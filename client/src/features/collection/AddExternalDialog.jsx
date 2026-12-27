import { useState } from "react";

import { Button } from "../../components/ui/button.jsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../../components/ui/dialog.jsx";
import { Input } from "../../components/ui/input.jsx";
import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select.jsx";
import { Textarea } from "../../components/ui/textarea.jsx";
import { createCollection } from "../../services/collection.api.js";
import TagInput from "../../components/problem/TagInput.jsx";
import { addTags } from "../problems/tags.js";
import { DIFFICULTIES, PRACTICE_STATUSES } from "./entries.js";

const EMPTY_FORM = {
  title: "",
  sourceName: "",
  sourceUrl: "",
  difficulty: "",
  practiceStatus: "todo",
  description: "",
  notes: "",
  tags: [],
  tagDraft: "",
  topics: [],
  topicDraft: "",
};

const inputClassName = "h-9 bg-background";
const textareaClassName = "resize-y bg-background";
const selectClassName =
  "w-full [&>select]:h-9 [&>select]:w-full [&>select]:bg-background";

const isHttpUrl = (value) => /^https?:\/\/\S+$/i.test(value);

// The API rejects empty strings for the link and difficulty, so blanks are left out.
const toPayload = (form) => {
  const payload = {
    sourceType: "external",
    title: form.title.trim(),
    practiceStatus: form.practiceStatus,
  };

  for (const field of ["sourceName", "sourceUrl", "difficulty", "description"]) {
    if (form[field].trim()) payload[field] = form[field].trim();
  }
  if (form.notes.trim()) payload.notes = form.notes;

  const tags = addTags(form.tags, form.tagDraft);
  const topics = addTags(form.topics, form.topicDraft);
  if (tags.length) payload.tags = tags;
  if (topics.length) payload.topics = topics;

  return payload;
};

const getErrorMessage = (error) => {
  if (!error.response) {
    return "Couldn't reach the server. Nothing was lost, so try again.";
  }

  return (
    error.response.data?.errors?.[0]?.message ||
    error.response.data?.message ||
    "Couldn't save the problem."
  );
};

function Field({ id, label, error, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium" htmlFor={id}>
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// The form state lives outside the dialog popup, so closing it keeps the draft.
function AddExternalDialog({ open, onOpenChange, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;

    const found = {};
    if (!form.title.trim()) found.title = "Add a title.";
    if (form.sourceUrl.trim() && !isHttpUrl(form.sourceUrl.trim())) {
      found.sourceUrl = "Start the link with http:// or https://";
    }
    setErrors(found);
    setSubmitError("");

    const firstError = Object.keys(found)[0];
    if (firstError) {
      document.getElementById(`external-${firstError}`)?.focus();
      return;
    }

    setIsSaving(true);

    try {
      const response = await createCollection(toPayload(form));
      onCreated(response.data.collectionItem);
      setForm(EMPTY_FORM);
      onOpenChange(false);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100vh-2rem)] gap-0 overflow-y-auto p-0 sm:max-w-xl">
        <div className="border-b border-border px-5 py-4">
          <DialogTitle>Add external problem</DialogTitle>
          <DialogDescription className="mt-1">
            Save a question from another site or an interview.
          </DialogDescription>
        </div>

        <form noValidate onSubmit={handleSubmit}>
          <fieldset className="space-y-4 px-5 py-4" disabled={isSaving}>
            <Field id="external-title" label="Title" error={errors.title}>
              <Input
                id="external-title"
                className={inputClassName}
                maxLength={200}
                placeholder="LRU Cache"
                aria-required="true"
                aria-invalid={Boolean(errors.title)}
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
              <Field id="external-sourceName" label="Source">
                <Input
                  id="external-sourceName"
                  className={inputClassName}
                  placeholder="LeetCode"
                  value={form.sourceName}
                  onChange={(event) => update("sourceName", event.target.value)}
                />
              </Field>
              <Field id="external-sourceUrl" label="Link" error={errors.sourceUrl}>
                <Input
                  id="external-sourceUrl"
                  type="url"
                  className={inputClassName}
                  placeholder="https://"
                  aria-invalid={Boolean(errors.sourceUrl)}
                  value={form.sourceUrl}
                  onChange={(event) => update("sourceUrl", event.target.value)}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="external-difficulty" label="Difficulty">
                <NativeSelect
                  id="external-difficulty"
                  className={selectClassName}
                  value={form.difficulty}
                  onChange={(event) => update("difficulty", event.target.value)}
                >
                  <NativeSelectOption value="">Not set</NativeSelectOption>
                  {DIFFICULTIES.map((difficulty) => (
                    <NativeSelectOption key={difficulty} value={difficulty}>
                      {difficulty}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
              <Field id="external-practiceStatus" label="Status">
                <NativeSelect
                  id="external-practiceStatus"
                  className={selectClassName}
                  value={form.practiceStatus}
                  onChange={(event) => update("practiceStatus", event.target.value)}
                >
                  {PRACTICE_STATUSES.map(({ value, label }) => (
                    <NativeSelectOption key={value} value={value}>
                      {label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TagInput
                id="external-topics"
                label="Topics"
                placeholder="Arrays, Design"
                tags={form.topics}
                draft={form.topicDraft}
                onTagsChange={(topics) => update("topics", topics)}
                onDraftChange={(draft) => update("topicDraft", draft)}
              />
              <TagInput
                id="external-tags"
                label="Tags"
                placeholder="hash-map, lru"
                tags={form.tags}
                draft={form.tagDraft}
                onTagsChange={(tags) => update("tags", tags)}
                onDraftChange={(draft) => update("tagDraft", draft)}
              />
            </div>

            <Field id="external-description" label="Question">
              <Textarea
                id="external-description"
                className={`${textareaClassName} min-h-24`}
                placeholder="Paste or summarize the question."
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
              />
            </Field>

            <Field id="external-notes" label="Your notes">
              <Textarea
                id="external-notes"
                className={`${textareaClassName} min-h-16`}
                placeholder="Approach, mistakes, things to remember."
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
              />
            </Field>
          </fieldset>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-border bg-popover px-5 py-3">
            {submitError && (
              <p className="mr-auto text-xs text-destructive" role="alert">
                {submitError}
              </p>
            )}
            <DialogClose render={<Button type="button" variant="ghost" className="h-9 px-3" />}>
              Cancel
            </DialogClose>
            <Button type="submit" className="h-9 px-4" disabled={isSaving}>
              {isSaving ? "Saving…" : "Save problem"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default AddExternalDialog;
