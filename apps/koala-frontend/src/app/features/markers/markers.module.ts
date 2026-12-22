import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkersRoutingModule } from './markers-routing.module';
import { MarkersOverviewPage } from './pages/markers-overview/markers-overview.page';
import { MarkerOverviewListComponent } from './components/marker-overview-list/marker-overview-list.component';
import { SharedModule } from '../../shared/shared.module';
import { MarkerButtonComponent } from './components/marker-button/marker-button.component';
import { MarkerIconComponent } from './components/marker-icon/marker-icon.component';
import { SliderModule } from 'primeng/slider';
import { TableModule } from 'primeng/table';
import { MarkerPreviewComponent } from './components/marker-preview/marker-preview.component';
import { MarkerService } from './services/marker.service';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SelectModule } from 'primeng/select';
import { ToolbarModule } from 'primeng/toolbar';
import { DialogModule } from 'primeng/dialog';
import { CheckboxModule } from 'primeng/checkbox';
import { TextareaModule } from 'primeng/textarea';
import { InputNumberModule } from 'primeng/inputnumber';
import { ColorPickerModule } from 'primeng/colorpicker';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { MarkerMaintainComponent } from './components/marker-maintain/marker-maintain.component';
import { RippleModule } from 'primeng/ripple';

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
