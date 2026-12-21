import { Injectable } from '@angular/core';
import { WaveSurferEvents } from 'wavesurfer.js';
import WaveSurfer from 'wavesurfer.js';
import TimelinePlugin from 'wavesurfer.js/dist/plugins/timeline.js';
import HoverPlugin from 'wavesurfer.js/dist/plugins/hover.js';
import { EventHandler } from 'wavesurfer.js/types/util';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import MP3Tag from 'mp3tag.js';
import { Subject } from 'rxjs';
import { SessionsService } from './sessions.service';
import { AccessTokenService } from '../../auth/services/access-token.service';
import { SwitchTubeWaveSurferMock } from './switchtube-wavesurfer.mock';
import { YouTubeWaveSurferMock } from './youtube-wavesurfer.mock';

// Label intervals in seconds; the smallest one that leaves enough room between two labels is used
const TIMELINE_INTERVALS = [
  1,
  2,
  5,
  10,
  15,
  30,
  60,
  120,
  300,
  600,
  900,
  1800,
  3600,
];
const MIN_PIXELS_BETWEEN_LABELS = 70;

function formatTime(sec: number): string {
  // round first: tick positions are sums of fractions (e.g. 0.2 + 0.2 + ...), 2 seconds may arrive as 1.9999
  const total = Math.round(sec);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Waveform colors come from CSS custom properties (styles.scss), so they follow the theme
function cssColor(property: string, fallback: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(property).trim() || fallback;
}

export enum MediaActions {
  Play = 1,
  Stop,
  Mute,
  Ready,
  Finish,
  Seeking,
}

export interface MediaEvent {
  actions: MediaActions;
  value?: number;
}

@Injectable({
  providedIn: 'root',
})
export class MediaControlService {
  uuid!: string | HTMLElement;
  private waves = new Map<string | HTMLElement, WaveSurfer | SwitchTubeWaveSurferMock | YouTubeWaveSurferMock>();

  private lastPlayPositionUpdate = -1;

  private mediaPlayStateChangedSubject = new Subject<MediaActions>();
  public mediaPlayStateChanged$ = this.mediaPlayStateChangedSubject.asObservable();

  constructor(
    private readonly sessionService: SessionsService,
    private readonly accessTokenService: AccessTokenService
  ) {}

  async load(trackurl: string, uuid: string) {
    this.uuid = uuid;

    let mediaElement;
    let mediaIFrame: HTMLIFrameElement;
    const media = this.sessionService.getFocusSession()?.media;
    const isVideoSession = this.sessionService.getFocusSession()?.isVideoSession;

    const isExternalVideo = media?.mimeType === 'external/switchtube' || media?.mimeType === 'external/youtube';

    let mediaBlob: Blob = new Blob();
    if (!isExternalVideo) {
      try {
        mediaBlob = await this.fetchMediaBlob(trackurl);
      } catch (e) {
        throw new Error('error fetching media file');
      }
    } else {
      // Yield one macrotask so Angular can render the *ngIf="session.isVideoSession"
      // container before we try to append the iframe into it.
      await new Promise<void>((resolve) => setTimeout(resolve));
    }

    if (isVideoSession) {
      if (isExternalVideo) {
        mediaIFrame = document.createElement('iframe');
        mediaIFrame.style.width = '100%';
        mediaIFrame.style.height = '100%';
        mediaIFrame.style.border = 'none';
        mediaIFrame.referrerPolicy = 'strict-origin-when-cross-origin';
        mediaIFrame.src = media?.name + '?enablejsapi=1' || '';
        mediaIFrame.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        mediaIFrame.allowFullscreen = true;

        document.getElementById('sessionVideo')?.appendChild(mediaIFrame);
      } else {
        mediaElement = document.createElement('video');
        mediaElement.style.width = '100%';
        mediaElement.style.height = '100%';
        mediaElement.controls = true;
        document.getElementById('sessionVideo')?.appendChild(mediaElement);
        mediaElement.src = URL.createObjectURL(mediaBlob);
      }
    } else {
      mediaElement = new Audio();
      mediaElement.src = URL.createObjectURL(mediaBlob);
    }

    this.createMediadata(mediaBlob);

    this.waves.set(
      this.uuid,
      media?.mimeType === 'external/switchtube'
        ? new SwitchTubeWaveSurferMock(mediaIFrame!)
        : media?.mimeType === 'external/youtube'
        ? new YouTubeWaveSurferMock(mediaIFrame!)
        : WaveSurfer.create({
            container: `#${this.uuid}`,
            cursorColor: cssColor('--koala-wave-cursor-color', '#0f766e'),
            cursorWidth: 2,
            progressColor: cssColor('--koala-wave-progress-color', '#14b8a6'),
            waveColor: cssColor('--koala-wave-color', '#a7dcd5'),
            barWidth: 2,
            barGap: 1,
            barRadius: 2,
            autoCenter: true,
            normalize: true,
            hideScrollbar: false,
            height: isVideoSession ? 0 : 100,
            media: mediaElement,
            plugins: isVideoSession
              ? []
              : [
                  HoverPlugin.create({
                    lineColor: cssColor('--koala-wave-cursor-color', '#0f766e'),
                    lineWidth: 1,
                    labelBackground: cssColor('--koala-wave-cursor-color', '#0f766e'),
                    labelColor: '#ffffff',
                    labelSize: '11px',
                  }),
                ],
          })
    );

    try {
      this.addEventHandler('pause', () => {
        this.mediaPlayStateChangedSubject.next(MediaActions.Stop);
      });
      this.addEventHandler('play', () => {
        this.mediaPlayStateChangedSubject.next(MediaActions.Play);
      });
      this.addEventHandler('finish', () => {
        this.mediaPlayStateChangedSubject.next(MediaActions.Finish);
      });
      this.addEventHandler('seeking', () => {
        this.mediaPlayStateChangedSubject.next(MediaActions.Seeking);
      });
      this.addEventHandler('ready', () => {
        if (!isVideoSession) {
          this.createTimelinePlugin();
        }
        this.mediaPlayStateChangedSubject.next(MediaActions.Ready);
      });
      this.addEventHandler('audioprocess', (currentTime) => {
        if (this.sessionService.getFocusSession()?.isSessionOwner) {
          if (
            //only send every 5s for syncing reasons => clients play on their own in that timeframe
            this.lastPlayPositionUpdate !== this.sessionService.getFocusSession()?.playPosition &&
            Math.round((this.sessionService.getFocusSession()?.playPosition || 0) * 1000 + 5000) <
              Math.round(currentTime * 1000)
          ) {
            this.sessionService
              .setPlayPosition(parseInt(this.sessionService.getFocusSession()?.id || '0'), currentTime)
              .subscribe({
                error: () => (this.lastPlayPositionUpdate = -1),
              });

            this.lastPlayPositionUpdate = this.sessionService.getFocusSession()?.playPosition || 0;
          }
        }
      });

      this.addEventHandler('seeking', (newTime) => {
        if (this.sessionService.getFocusSession()?.isSessionOwner) {
          this.sessionService
            .setPlayPosition(parseInt(this.sessionService.getFocusSession()?.id || '0'), newTime)
            .subscribe();
        }
      });
    } catch (e) {
      throw new Error('cannot load audio wave');
    }
  }

  setPosition(positionInSeconds: number) {
    try {
      this.getWave().setTime(positionInSeconds);
    } catch {
      console.log('error setting media time position');
    }
  }

  private async createMediadata(blob: Blob): Promise<any> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = function () {
        const buff = this.result as ArrayBufferLike;
        const mp3tag = new MP3Tag(buff);
        mp3tag.read();
        if (mp3tag.error !== '') {
          reject('');
        }
        resolve(
          (navigator.mediaSession.metadata = new MediaMetadata({
            album: mp3tag.tags.album,
            artist: mp3tag.tags.artist,
            title: mp3tag.tags.title,
            artwork: [],
          }))
        );
      };
      reader.readAsArrayBuffer(blob);
    });
  }

  private async fetchMediaBlob(url: string) {
    const resp = await fetch(url, {
      headers: {
        Authorization: `Bearer ${this.accessTokenService.getAccessToken()}`,
      },
    });
    return resp.blob();
  }

  private getWave(): WaveSurfer | SwitchTubeWaveSurferMock | YouTubeWaveSurferMock {
    const w = this.waves.get(this.uuid);
    if (w == undefined) {
      throw Error('no wavesurfer instance');
    }
    return w;
  }

  public getMetadata() {
    return navigator.mediaSession.metadata;
  }

  public getDuration() {
    const w = this.getWave();
    return w.getDuration();
  }

  public getCurrentTime() {
    const w = this.getWave();
    return w.getCurrentTime();
  }

  public togglePlay() {
    try {
      const w = this.getWave();
      if (!w.isPlaying()) {
        w.play();
        this.mediaPlayStateChangedSubject.next(MediaActions.Play);
      } else {
        w?.pause();
        this.mediaPlayStateChangedSubject.next(MediaActions.Stop);
      }
    } catch (error) {
      console.error(error);
      throw new Error(`cannot play/pause audio file: ${error}`);
    }
  }

  public stop() {
    try {
      const w = this.getWave();
      w.stop();
    } catch (error) {
      console.error(error);
      throw new Error(`cannot stop audio file: ${error}`);
    }
  }

  public skipBackward() {
    try {
      const w = this.getWave();
      if (w.isPlaying()) {
        w.seekTo(1);
      }
    } catch (error) {
      console.error(error);
      throw new Error(`cannot skip backward audio file: ${error}`);
    }
  }

  public skipForward() {
    try {
      const w = this.getWave();
      if (w.isPlaying()) {
        w.seekTo(1);
      }
    } catch (error) {
      console.error(error);
      throw new Error(`cannot skip forward audio file: ${error}`);
    }
  }

  public onVolumeChange(volume: number) {
    try {
      const w = this.getWave();
      w.setVolume(volume * 0.01);
    } catch (error) {
      console.error(error);
      throw new Error(`cannot change volume for audio file: ${error}`);
    }
  }

  public onMute(mute: number) {
    try {
      const w = this.getWave();
      w.setMuted(!!mute);
    } catch (error) {
      console.error(error);
      throw new Error(`cannot mute/unmute audio file: ${error}`);
    }
  }

  public setInteraction(enabled: boolean) {
    const wavesurfer = this.getWave();
    wavesurfer.setOptions({
      interact: enabled,
    });
  }

  public addEventHandler(eventName: keyof WaveSurferEvents, handler: EventHandler) {
    try {
      const w = this.getWave();
      return w.on(eventName, handler);
    } catch (error) {
      console.error(error);
    }
    return;
  }

  public destroy() {
    try {
      const w = this.getWave();
      w.unAll();
      w.destroy();
    } catch (error) {
      console.error(error);
    }
  }

  private createTimelinePlugin() {
    const timelineContainer = document.getElementById(`${this.uuid}-timeline`);
    if (!timelineContainer) return;
    const w = this.getWave();
    const pixelsPerSecond = timelineContainer.getBoundingClientRect().width / Math.max(w.getDuration(), 1);
    const interval =
      TIMELINE_INTERVALS.find((seconds) => seconds * pixelsPerSecond >= MIN_PIXELS_BETWEEN_LABELS) ??
      TIMELINE_INTERVALS[TIMELINE_INTERVALS.length - 1];
    const pl = TimelinePlugin.create({
      container: timelineContainer,
      // a tick every fifth of the label interval; label intervals are given in seconds
      timeInterval: interval / 5,
      primaryLabelInterval: interval,
      secondaryLabelInterval: interval,
      style: { color: cssColor('--text-color-secondary', '#6b7280'), fontSize: '11px' },
      formatTimeCallback: formatTime,
    });
    w.registerPlugin(pl);
    // force rerender
    w.zoom(0);
  }
}
