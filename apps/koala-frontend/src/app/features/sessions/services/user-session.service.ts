import { Injectable } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { Observable } from 'rxjs';
import {
  CreateUserSessionGQL,
  CreateUserSessionMutation,
  InviteParticipantsGQL,
  RemoveUserSessionGQL,
} from '../../../graphql/generated/graphql';
import { SessionsService } from './sessions.service';
import { AuthService } from '../../auth/services/auth.service';
import { Session } from '../types/session.entity';

@Injectable()
export class UserSessionService {
  userID = 0;

  constructor(
    private readonly createUserSessionGQL: CreateUserSessionGQL,
    private readonly inviteParticipantsGQL: InviteParticipantsGQL,
    private readonly removeUserSessionGQL: RemoveUserSessionGQL,
    private readonly sessionService: SessionsService,
    private readonly authService: AuthService
  ) {
    this.authService.me().subscribe({
      next: (data) => {
        this.userID = parseInt(data.id);
      },
    });
  }

  addParticipantToSession(
    sessionId: number,
    email: string
  ): Observable<Apollo.MutateResult<CreateUserSessionMutation>> {
    return this.createUserSessionGQL.mutate({
      variables: {
        sessionId,
        email,
      },
    });
  }

  inviteParticpants(sessionId: number, userSessionIds: string[], invitationMessage: string) {
    return this.inviteParticipantsGQL.mutate({
      variables: {
        sessionId,
        userSessionIds,
        message: invitationMessage,
      },
    });
  }

  removeParticipantFromSession(userSessionId: number) {
    return this.removeUserSessionGQL.mutate({
      variables: {
        userSessionId,
      },
    });
  }

  getOwnUserSession(session: Session) {
    return session.userSessions?.filter((userSession) => userSession.owner?.id === this.userID.toString())[0];
  }

  getOwnUserSessionFromFocusSession() {
    const focusSession = this.sessionService.getFocusSession();

    if (focusSession) {
      return this.getOwnUserSession(focusSession);
    } else {
      return null;
    }
  }
}
