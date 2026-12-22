import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkersRoutingModule } from './markers-routing.module';
import { MarkersOverviewPage } from './pages/markers-overview/markers-overview.page';
import { MarkerOverviewListComponent } from './components/marker-overview-list/marker-overview-list.component';
import { SharedModule } from '../../shared/shared.module';
import { MarkerButtonComponent } from './components/marker-button/marker-button.component';
import { MarkerIconComponent } from './components/marker-icon/marker-icon.component';
import { SliderModule } from '@openng/optimus-ui/slider';
import { TableModule } from '@openng/optimus-ui/table';
import { MarkerPreviewComponent } from './components/marker-preview/marker-preview.component';
import { MarkerService } from './services/marker.service';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { IconFieldModule } from '@openng/optimus-ui/iconfield';
import { InputIconModule } from '@openng/optimus-ui/inputicon';
import { SelectModule } from '@openng/optimus-ui/select';
import { ToolbarModule } from '@openng/optimus-ui/toolbar';
import { DialogModule } from '@openng/optimus-ui/dialog';
import { CheckboxModule } from '@openng/optimus-ui/checkbox';
import { TextareaModule } from '@openng/optimus-ui/textarea';
import { InputNumberModule } from '@openng/optimus-ui/inputnumber';
import { ColorPickerModule } from '@openng/optimus-ui/colorpicker';
import { ToggleSwitchModule } from '@openng/optimus-ui/toggleswitch';
import { MarkerMaintainComponent } from './components/marker-maintain/marker-maintain.component';
import { RippleModule } from '@openng/optimus-ui/ripple';

@NgModule({
  declarations: [
    MarkersOverviewPage,
    MarkerOverviewListComponent,
    MarkerButtonComponent,
    MarkerIconComponent,
    MarkerPreviewComponent,
    MarkerMaintainComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    MarkersRoutingModule,
    SliderModule,
    TableModule,
    InputTextModule,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    SelectModule,
    ToolbarModule,
    DialogModule,
    CheckboxModule,
    TextareaModule,
    InputNumberModule,
    ColorPickerModule,
    ToggleSwitchModule,
    RippleModule,
  ],
  exports: [
    MarkerOverviewListComponent,
    MarkerButtonComponent,
    MarkerIconComponent,
    MarkerPreviewComponent,
    MarkerMaintainComponent,
  ],
})
export class MarkersModule {}
