import { Component, Input, Output, EventEmitter, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Slider } from 'primeng/slider';
import { Marker } from '../../../sessions/types/marker.entity';
import { MarkerType } from '../../../../graphql/generated/graphql';
import { MediaControlService, MediaActions } from '../../../sessions/services/media-control.service';
import { Subject, filter, takeUntil } from 'rxjs';

@Component({
  selector: 'koala-marker-button',
  templateUrl: './marker-button.component.html',
  styleUrls: [
    './marker-button.component.scss',
  ],
})
export class MarkerButtonComponent implements OnInit, OnDestroy {
  MarkerType = MarkerType;
  @Input() marker!: Marker;
  @Output() event = new EventEmitter<{ marker: Marker; value?: number }>();
  @Input() active = false;
  range = 0;
  sliderValue = 0;
  _enabled = false;
  @ViewChild(Slider) slider?: Slider;
  // value of the last slider event; the same value is not reported twice (a drag can end with onChange and onSlideEnd)
  private lastReportedSliderValue?: number;
  private readonly destroy$ = new Subject<void>();

  @Input() set enabled(value: boolean) {
    this._enabled = value;
    if (!value) {
      this.active = false;
    }
  }

  get enabled(): boolean {
    return this._enabled;
  }

  constructor(private readonly mediaControlService: MediaControlService) {}

  ngOnInit(): void {
    this.sliderValue = this.marker.valueRangeFrom || 0;
    this.mediaControlService.mediaPlayStateChanged$
      .pipe(filter((mediaAction) => mediaAction === MediaActions.Stop || mediaAction === MediaActions.Seeking))
      .pipe(filter(() => this.marker.type === MarkerType.Range))
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          if (this.active) {
            this.active = false;
          }
        },
      });

    // after pausing, stopping, seeking or the end, the running slider annotation is closed by the session page,
    // so the current value may start a new one
    this.mediaControlService.mediaPlayStateChanged$
      .pipe(
        filter(
          (mediaAction) =>
            mediaAction === MediaActions.Stop ||
            mediaAction === MediaActions.Seeking ||
            mediaAction === MediaActions.Finish
        )
      )
      .pipe(filter(() => this.marker.type === MarkerType.Slider))
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => (this.lastReportedSliderValue = undefined));
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onClick() {
    switch (this.marker.type) {
      case MarkerType.Event:
        this.eventButton();
        break;
      case MarkerType.Range:
        this.rangeButton();
        break;
    }
  }

  // PrimeNG only emits onSlideEnd after dragging the handle. Clicking the bar or using the arrow keys
  // only emits onChange, so those changes count immediately; while dragging, the value counts at the end.
  onSliderChange() {
    if (!this.slider?.dragging) {
      this.sliderButton();
    }
  }

  onSlideEnd() {
    this.sliderButton();
  }

  private rangeButton() {
    this.event.emit({ marker: this.marker });
    this.active = !this.active;
  }

  private eventButton() {
    this.event.emit({ marker: this.marker });
  }

  private sliderButton() {
    const value = this.sliderValue || 0;
    if (value === this.lastReportedSliderValue) {
      return;
    }
    this.lastReportedSliderValue = value;
    this.event.emit({ marker: this.marker, value });
  }
}
