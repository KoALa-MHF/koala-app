import { Injectable } from '@angular/core';
import {
  CreateAnnotationCommentGQL,
  CreateAnnotationGQL,
  CreateAnnotationInput,
  DeleteAnnotationGQL,
  RemoveAnnotationAudioGQL,
  RemoveAnnotationCommentGQL,
  UpdateAnnotationCommentGQL,
  UpdateAnnotationNoteGQL,
} from '../../../graphql/generated/graphql';
import { Subject } from 'rxjs';

@Injectable()
export class AnnotationService {
  private selectedAnnotationId: number | undefined;
  private annotationSelectedSubject = new Subject<number>();
  public annotationSelected$ = this.annotationSelectedSubject.asObservable();

  constructor(
    private readonly createAnnotationGQL: CreateAnnotationGQL,
    private readonly deleteAnnotationGQL: DeleteAnnotationGQL,
    private readonly updateAnnotationNoteGQL: UpdateAnnotationNoteGQL,
    private readonly removeAnnotationAudioGQL: RemoveAnnotationAudioGQL,
    private readonly createAnnotationCommentGQL: CreateAnnotationCommentGQL,
    private readonly updateAnnotationCommentGQL: UpdateAnnotationCommentGQL,
    private readonly removeAnnotationCommentGQL: RemoveAnnotationCommentGQL
  ) {}

  create(annotation: CreateAnnotationInput) {
    return this.createAnnotationGQL.mutate({ variables: { createAnnotation: annotation } });
  }

  remove(id: number) {
    return this.deleteAnnotationGQL.mutate({ variables: { id } });
  }

  updateNote(id: number, note: string) {
    return this.updateAnnotationNoteGQL.mutate({ variables: { id, note } });
  }

  removeMedia(id: number) {
    return this.removeAnnotationAudioGQL.mutate({ variables: { id } });
  }

  createComment(id: number, text: string) {
    return this.createAnnotationCommentGQL.mutate({ variables: { annotationId: id, commentText: text } });
  }

  updateComment(commentId: number, text: string) {
    return this.updateAnnotationCommentGQL.mutate({ variables: { commentId, commentText: text } });
  }

  removeComment(commentId: number) {
    return this.removeAnnotationCommentGQL.mutate({ variables: { commentId } });
  }

  setSelected(annotationId: number) {
    this.selectedAnnotationId = annotationId;
    this.annotationSelectedSubject.next(this.selectedAnnotationId);
  }
}
