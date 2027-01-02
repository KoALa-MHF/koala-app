import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginPage } from './pages/login-page/login.page';
import { SharedModule } from '../../shared/shared.module';
import { InputTextModule } from '@openng/optimus-ui/inputtext';
import { FloatLabelModule } from '@openng/optimus-ui/floatlabel';
import { ImageModule } from '@openng/optimus-ui/image';
import { DialogModule } from '@openng/optimus-ui/dialog';

import { AuthRoutingModule } from './auth-routing.module';
import { UserProfileComponent } from './components/user-profile/user-profile.component';
import { AuthGuard } from './guards/auth.guard';

@NgModule({
  declarations: [
    LoginPage,
    UserProfileComponent,
  ],
  imports: [
    CommonModule,
    SharedModule,
    InputTextModule,
    FloatLabelModule,
    ImageModule,
    AuthRoutingModule,
    DialogModule,
  ],
  exports: [
    LoginPage,
    UserProfileComponent,
  ],
  providers: [
    AuthGuard,
  ],
})
export class AuthModule {}
