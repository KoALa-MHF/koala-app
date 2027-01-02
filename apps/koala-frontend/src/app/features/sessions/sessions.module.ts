import { NgModule } from '@angular/core';

import { SessionsRoutingModule } from './sessions-routing.module';
import { SessionsOverviewPage } from './pages/sessions-overview/sessions-overview.page';
import { ToolbarsService } from './services/toolbars.service';

// Optimus UI modules
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { TextareaModule } from '@openng/optimus-ui/textarea';
import { RadioButtonModule } from '@openng/optimus-ui/radiobutton';
import { DatePickerModule } from '@openng/optimus-ui/datepicker';
import { CheckboxModule } from '@openng/optimus-ui/checkbox';
import { TableModule } from '@openng/optimus-ui/table';
import { SelectModule } from '@openng/optimus-ui/select';
import { ColorPickerModule } from '@openng/optimus-ui/colorpicker';
import { RippleModule } from '@openng/optimus-ui/ripple';
import { FileUploadModule } from '@openng/optimus-ui/fileupload';
import { TabsModule } from '@openng/optimus-ui/tabs';
import { DialogModule } from '@openng/optimus-ui/dialog';
import { AccordionModule } from '@openng/optimus-ui/accordion';
import { PopoverModule } from '@openng/optimus-ui/popover';
import { DrawerModule } from '@openng/optimus-ui/drawer';
import { DividerModule } from '@openng/optimus-ui/divider';
import { ToolbarModule } from '@openng/optimus-ui/toolbar';
import { InputNumberModule } from '@openng/optimus-ui/inputnumber';
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { ConfirmDialogModule } from '@openng/optimus-ui/confirmdialog';
import { BlockUIModule } from '@openng/optimus-ui/blockui';
import { ButtonModule } from '@openng/optimus-ui/button';

import { QRCodeComponent } from 'angularx-qrcode';

import { DragDropModule } from '@angular/cdk/drag-drop';
import { MixedCdkDragDropModule } from 'angular-mixed-cdk-drag-drop';

import { SessionsOverviewTableComponent } from './components/sessions-overview-table/sessions-overview-table.component';
import { SessionMaintainPage } from './pages/session-maintain/session-maintain.page';
import { SessionPage } from './pages/session/session.page';
import { SessionBasicDataComponent } from './components/session-basic-data/session-basic-data.component';
import { SharedModule } from '../../shared/shared.module';
import { SessionDetailsComponent } from './components/session-details/session-details.component';
import { SessionDatesComponent } from './components/session-dates/session-dates.component';
import { SessionMediaComponent } from './components/session-media/session-media.component';
import { MediaWaveComponent } from './components/media-wave/media-wave.component';
import { MediaPlayerComponent } from './components/media-player/media-player.component';
import { MediaService } from './services/media.service';
import { SessionDataComponent } from './components/session-data/session-data.component';
import { SessionMarkerDataComponent } from './components/session-marker-data/session-marker-data.component';
import { MarkerPlacementComponent } from './components/marker-placement/marker-placement.component';
import { SkeletonModule } from '@openng/optimus-ui/skeleton';
import { SessionParticipantsComponent } from './components/session-participants/session-participants.component';
import { SessionParticipantsOverviewComponent } from './components/session-participants-overview/session-participants-overview.component';
import { SessionParticipantsInvitationComponent } from './components/session-participants-invitation/session-participants-invitation.component';
import { AnnotationService } from './services/annotation.service';
import { MarkerToolbarComponent } from './components/marker-toolbar/marker-toolbar.component';
import { UserSessionService } from './services/user-session.service';
import { AnnotationComponent } from './components/annotation/annotation.component';
import { SessionQrcodeComponent } from './components/session-qrcode/session-qrcode.component';
import { SessionMarkerLibraryComponent } from './components/session-marker-library/session-marker-library.component';
import { SessionInfoPage } from './pages/session-info/session-info.page';
import { SessionAnalysisPage } from './pages/session-analysis/session-analysis.page';
import { VisibleFilterPipe } from './components/marker-toolbar/marker-visible.pipe';
import { SessionOwnerPipe } from './pipes/session-owner.pipe';
import { SessionStatusPipe } from './pipes/session-status.pipe';
import { VolumeControlComponent } from './components/volume-control/volume-control.component';
import { SessionTimerComponent } from './components/session-timer/session-timer.component';
import { MarkersModule } from '../markers/markers.module';
import { SessionMarkerPreviewComponent } from './components/session-marker-preview/session-marker-preview.component';
import { SessionMarkerMaintainComponent } from './components/session-marker-maintain/session-marker-maintain.component';
import { AnnotationDetailComponent } from './components/annotation-detail/annotation-detail.component';
import { TimePipe } from './pipes/time.pipe';
import { AnnotationTextCommentComponent } from './components/annotation-text-comment/annotation-text-comment.component';
import { AnnotationAudioCommentComponent } from './components/annotation-audio-comment/annotation-audio-comment.component';
import { AnnotationTextCommentListComponent } from './components/annotation-text-comment-list/annotation-text-comment-list.component';
import { OrderByDatePipe } from './pipes/order-by-date.pipe';
import { SessionNotFoundPage } from './pages/session-not-found/session-not-found.page';
import { SessionNotActivePage } from './pages/session-not-active/session-not-active.page';
import { VideoTimelineComponent } from './components/video-timeline/video-timeline.component';

@NgModule({
  declarations: [
    SessionsOverviewPage,
    SessionsOverviewTableComponent,
    SessionMaintainPage,
    SessionPage,
    SessionBasicDataComponent,
    SessionDetailsComponent,
    SessionDatesComponent,
    SessionMediaComponent,
    SessionDataComponent,
    SessionMarkerDataComponent,
    MarkerPlacementComponent,
    MediaWaveComponent,
    MediaPlayerComponent,
    SessionParticipantsComponent,
    SessionParticipantsOverviewComponent,
    SessionParticipantsInvitationComponent,
    MarkerToolbarComponent,
    AnnotationComponent,
    SessionQrcodeComponent,
    SessionMarkerLibraryComponent,
    SessionInfoPage,
    SessionAnalysisPage,
    VisibleFilterPipe,
    SessionOwnerPipe,
    SessionStatusPipe,
    TimePipe,
    OrderByDatePipe,
    VolumeControlComponent,
    SessionTimerComponent,
    SessionMarkerPreviewComponent,
    SessionMarkerMaintainComponent,
    AnnotationDetailComponent,
    AnnotationTextCommentComponent,
    AnnotationAudioCommentComponent,
    AnnotationTextCommentListComponent,
    SessionNotFoundPage,
    SessionNotActivePage,
    VideoTimelineComponent,
  ],
  imports: [
    SharedModule,
    SessionsRoutingModule,
    InputTextModule,
    FloatLabelModule,
    RadioButtonModule,
    DatePickerModule,
    CheckboxModule,
    TableModule,
    TextareaModule,
    SelectModule,
    ColorPickerModule,
    SkeletonModule,
    RippleModule,
    FileUploadModule,
    DragDropModule,
    TabsModule,
    DialogModule,
    MixedCdkDragDropModule,
    AccordionModule,
    PopoverModule,
    QRCodeComponent,
    DrawerModule,
    DividerModule,
    ToolbarModule,
    InputNumberModule,
    ToggleSwitchModule,
    ConfirmDialogModule,
    MarkersModule,
    BlockUIModule,
    ButtonModule,
  ],
  providers: [
    MediaService,
    ToolbarsService,
    UserSessionService,
    AnnotationService,
  ],
})
export class SessionsModule {}
