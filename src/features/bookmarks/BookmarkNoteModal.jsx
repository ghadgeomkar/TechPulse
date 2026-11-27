import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Modal from '../../components/Modal';

export const NOTE_MAX_LENGTH = 200;

const noteSchema = z.object({
  note: z.string().trim().max(NOTE_MAX_LENGTH, `Keep it under ${NOTE_MAX_LENGTH} characters`),
});

export default function BookmarkNoteModal({ bookmark, onSave, onClose }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(noteSchema), defaultValues: { note: bookmark.note ?? '' } });

  const length = useWatch({ control, name: 'note' })?.length ?? 0;

  const onSubmit = ({ note }) => {
    onSave(note);
    onClose();
  };

  return (
    <Modal title="Edit note" onClose={onClose}>
      <p className="bookmark-note__story">{bookmark.title}</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="field">
          <label htmlFor="bookmark-note" className="field__label">
            Note
          </label>
          <textarea
            id="bookmark-note"
            className="field__input"
            rows={4}
            aria-invalid={Boolean(errors.note)}
            aria-describedby="bookmark-note-help"
            {...register('note')}
          />
          <span id="bookmark-note-help" className={errors.note ? 'field__error' : 'bookmark-note__count'}>
            {errors.note?.message ?? `${length}/${NOTE_MAX_LENGTH}`}
          </span>
        </div>
        <div className="bookmark-note__actions">
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button--primary">
            Save note
          </button>
        </div>
      </form>
    </Modal>
  );
}
