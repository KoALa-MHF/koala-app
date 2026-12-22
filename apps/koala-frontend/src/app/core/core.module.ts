import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';

import { ToolbarModule } from '@openng/optimus-ui/toolbar';
import { DividerModule } from '@openng/optimus-ui/divider';
import { MenuModule } from '@openng/optimus-ui/menu';
import { SharedModule } from '../shared/shared.module';
import { ImageModule } from '@openng/optimus-ui/image';
import { PopoverModule } from '@openng/optimus-ui/popover';
import { PanelModule } from '@openng/optimus-ui/panel';
import { ToggleButtonModule } from '@openng/optimus-ui/togglebutton';
import { SplitButtonModule } from '@openng/optimus-ui/splitbutton';
import { DrawerModule } from '@openng/optimus-ui/drawer';
import { AboutPage } from './pages/about/about.page';
import { ImprintPage } from './pages/imprint/imprint.page';
import { CoreRoutingModule } from './core-routing.module';

@NgModule({
  declarations: [
    HeaderComponent,
    FooterComponent,
    AboutPage,
    ImprintPage,
  ],
  imports: [
    CommonModule,
    ToolbarModule,
    DividerModule,
    MenuModule,
    SharedModule,
    ImageModule,
    PopoverModule,
    PanelModule,
    ToggleButtonModule,
    DrawerModule,
    CoreRoutingModule,
    SplitButtonModule,
  ],
  exports: [
    HeaderComponent,
    FooterComponent,
  ],
})
export class CoreModule {}
