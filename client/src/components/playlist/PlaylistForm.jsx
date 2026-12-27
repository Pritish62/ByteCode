import { useState } from "react";
import { LoaderCircle } from "lucide-react";

import { getErrorMessage } from "../../features/collection/errors.js";
import { Button } from "../ui/button.jsx";
import { DialogClose } from "../ui/dialog.jsx";
import { Input } from "../ui/input.jsx";
import { Textarea } from "../ui/textarea.jsx";

// The same limits as the API validators.
const NAME_LIMIT = 100;
const DESCRIPTION_LIMIT = 500;

// Splits a failed save into messages for the fields and one for the whole form.
const readSaveError = (error, fallback) => {
  const fields = {};

  for (const { path, message } of error.response?.data?.errors ?? []) {
    if (path === "name" || path === "description") fields[path] ??= message;
  }

  if (Object.keys(fields).length > 0) return { fields, form: "" };

  // For a server fault, "Internal server error" would not help the user.
  const isServerFault = error.response?.status >= 500;

  return {
    fields,
    form: isServerFault
      ? `${fallback} Try again in a moment.`
      : getErrorMessage(error, fallback),
  };
};

// The message and the counter share a line, so showing a message moves nothing.
function FieldFooter({ errorId, error, length, limit }) {
  return (
    <div className="mt-1 flex justify-between gap-3 text-[11px] leading-4">
      <p id={errorId} className="text-destructive" role="alert">
        {error}
      </p>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {length}/{limit}
      </span>
    </div>
  );
}

// The fields shared by the create and edit dialogs. `playlist` is null when
// creating.
function PlaylistForm({ playlist, isSaving, onSavingChange, onSubmit, onClose }) {
  const isEditing = Boolean(playlist);
  const [name, setName] = useState(playlist?.name ?? "");
  const [description, setDescription] = useState(playlist?.description ?? "");
  const [isNameTouched, setIsNameTouched] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  const trimmedName = name.trim();
  const isNameValid = trimmedName.length > 0 && trimmedName.length <= NAME_LIMIT;
  const nameError =
    fieldErrors.name ??
    (isNameTouched && !trimmedName ? "Playlist name is required." : "");

  const clearFieldError = (field) => {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving || !isNameValid) return;

    const values = { name: trimmedName, description: description.trim() };

    if (isEditing && values.name === playlist.name && values.description === playlist.description) {
      onClose();
      return;
    }

    onSavingChange(true);
    setFieldErrors({});
    setFormError("");

    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      const failure = readSaveError(
        error,
        isEditing ? "Couldn't save your changes." : "Couldn't create the playlist.",
      );
      setFieldErrors(failure.fields);
      setFormError(failure.form);
    } finally {
      onSavingChange(false);
    }
  };

  const submitLabel = isEditing ? "Save Changes" : "Create Playlist";
  const savingLabel = isEditing ? "Saving…" : "Creating…";

  return (
    <form noValidate onSubmit={handleSubmit}>
      <fieldset className="space-y-3" disabled={isSaving}>
        <div>
          <label className="mb-1.5 block text-xs font-medium" htmlFor="playlist-name">
            Playlist Name
            <span className="ml-0.5 text-destructive" aria-hidden="true">
              *
            </span>
          </label>
          <Input
            id="playlist-name"
            className="h-9 bg-background"
            maxLength={NAME_LIMIT}
            placeholder="e.g. Top 50 DSA Problems"
            autoComplete="off"
            aria-required="true"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "playlist-name-error" : undefined}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setIsNameTouched(true);
              clearFieldError("name");
            }}
            onBlur={() => setIsNameTouched(true)}
          />
          <FieldFooter
            errorId="playlist-name-error"
            error={nameError}
            length={name.length}
            limit={NAME_LIMIT}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium" htmlFor="playlist-description">
            Description (optional)
          </label>
          <Textarea
            id="playlist-description"
            className="min-h-24 resize-y bg-background"
            maxLength={DESCRIPTION_LIMIT}
            placeholder="What is this playlist about?"
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={
              fieldErrors.description ? "playlist-description-error" : undefined
            }
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              clearFieldError("description");
            }}
          />
          <FieldFooter
            errorId="playlist-description-error"
            error={fieldErrors.description}
            length={description.length}
            limit={DESCRIPTION_LIMIT}
          />
        </div>

        {formError && (
          <p
            className="rounded-md border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            role="alert"
          >
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <DialogClose render={<Button type="button" variant="ghost" size="lg" />}>
            Cancel
          </DialogClose>
          <Button type="submit" size="lg" disabled={isSaving || !isNameValid}>
            {isSaving && (
              <LoaderCircle className="animate-spin" data-icon="inline-start" aria-hidden="true" />
            )}
            {isSaving ? savingLabel : submitLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

export default PlaylistForm;
