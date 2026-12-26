import { useState } from "react";
import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "../../components/ui/button.jsx";
import { Input } from "../../components/ui/input.jsx";
import { Textarea } from "../../components/ui/textarea.jsx";
import ExampleEditor from "../../features/problems/ExampleEditor.jsx";
import TagInput from "../../features/problems/TagInput.jsx";
import { addTags } from "../../features/problems/tags.js";
import { createProblem } from "../../services/problem.api.js";

const DIFFICULTIES = [
  { value: "Easy", selectedClassName: "text-emerald-600 dark:text-emerald-400" },
  { value: "Medium", selectedClassName: "text-amber-600 dark:text-amber-400" },
  { value: "Hard", selectedClassName: "text-rose-600 dark:text-rose-400" },
];

const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public", description: "Anyone, once published" },
  { value: "private", label: "Private", description: "Only you" },
];

let lastExampleId = 0;
const createExample = () => ({
  id: (lastExampleId += 1),
  input: "",
  expectedOutput: "",
  explanation: "",
});

const createInitialForm = () => ({
  title: "",
  description: "",
  difficulty: "Easy",
  visibility: "public",
  tags: [],
  tagDraft: "",
  topics: [],
  topicDraft: "",
  constraints: "",
  examples: [createExample()],
});

const isFilled = (example) =>
  Boolean(
    example.input.trim() ||
      example.expectedOutput.trim() ||
      example.explanation.trim(),
  );

// Returned in page order so the first entry is the field to focus.
const findErrors = (form) => {
  const errors = [];

  if (!form.title.trim()) {
    errors.push({ key: "title", focusId: "problem-title", message: "Add a title." });
  }
  if (!form.description.trim()) {
    errors.push({
      key: "description",
      focusId: "problem-description",
      message: "Add a description.",
    });
  }

  for (const example of form.examples.filter(isFilled)) {
    const hasInput = Boolean(example.input.trim());

    if (!hasInput || !example.expectedOutput.trim()) {
      errors.push({
        key: `example-${example.id}`,
        focusId: `example-${example.id}-${hasInput ? "output" : "input"}`,
        message: "Add both an input and an output, or clear this example.",
      });
    }
  }

  return errors;
};

const toPayload = (form) => ({
  title: form.title.trim(),
  description: form.description.trim(),
  difficulty: form.difficulty,
  tags: addTags(form.tags, form.tagDraft),
  topics: addTags(form.topics, form.topicDraft),
  constraints: form.constraints
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean),
  sampleTestCases: form.examples.filter(isFilled).map((example) => ({
    input: example.input.trim(),
    expectedOutput: example.expectedOutput.trim(),
    explanation: example.explanation.trim(),
  })),
  isPublic: form.visibility === "public",
});

const getErrorMessage = (error) => {
  if (!error.response) {
    return "Couldn't reach the server. Nothing was lost, so try again.";
  }

  return (
    error.response.data?.errors?.[0]?.message ||
    error.response.data?.message ||
    "Couldn't create the problem."
  );
};

function FieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} className="mt-1.5 text-xs text-destructive" role="alert">
      {message}
    </p>
  );
}

function CreateProblemPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(createInitialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const updateExample = (id, field, value) => {
    setForm((current) => ({
      ...current,
      examples: current.examples.map((example) =>
        example.id === id ? { ...example, [field]: value } : example,
      ),
    }));
    setErrors((current) => ({ ...current, [`example-${id}`]: undefined }));
  };

  const addExample = () => {
    updateField("examples", [...form.examples, createExample()]);
  };

  const removeExample = (id) => {
    updateField(
      "examples",
      form.examples.filter((example) => example.id !== id),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const found = findErrors(form);
    setErrors(Object.fromEntries(found.map(({ key, message }) => [key, message])));
    setSubmitError("");

    if (found.length > 0) {
      document.getElementById(found[0].focusId)?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createProblem(toPayload(form));
      const problemId = response.data?.problem?._id;

      navigate(problemId ? `/problems/${problemId}` : "/problems", {
        replace: true,
      });
    } catch (error) {
      setSubmitError(getErrorMessage(error));
      setIsSubmitting(false);
    }
  };

  const handleFormKeyDown = (event) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      event.currentTarget.requestSubmit();
    }
  };

  // Enter in the title moves on instead of submitting a half-written problem.
  const handleTitleKeyDown = (event) => {
    if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      document.getElementById("problem-description")?.focus();
    }
  };

  return (
    <div className="@container mx-auto w-full max-w-5xl">
      <header className="border-b border-border pb-4">
        <nav className="text-xs text-muted-foreground" aria-label="Breadcrumb">
          <Link className="hover:text-foreground" to="/problems">
            Problems
          </Link>
          <span className="mx-1.5" aria-hidden="true">
            /
          </span>
          New
        </nav>
        <h1 className="mt-1 text-xl font-semibold tracking-tight">New problem</h1>
      </header>

      <form noValidate onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
        <fieldset className="min-w-0" disabled={isSubmitting}>
          <div className="grid gap-x-8 gap-y-6 pt-5 @3xl:grid-cols-[minmax(0,1fr)_15rem]">
            <div className="@container min-w-0 space-y-5">
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label className="text-xs font-medium" htmlFor="problem-title">
                    Title
                  </label>
                  {form.title.length >= 150 && (
                    <span className="text-[11px] text-muted-foreground">
                      {form.title.length}/200
                    </span>
                  )}
                </div>
                <Input
                  id="problem-title"
                  className="h-10 bg-background px-3 text-sm md:text-sm"
                  maxLength={200}
                  placeholder="Two Sum"
                  aria-required="true"
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "problem-title-error" : undefined}
                  value={form.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  onKeyDown={handleTitleKeyDown}
                />
                <FieldError id="problem-title-error" message={errors.title} />
              </div>

              <div>
                <label
                  className="mb-1.5 block text-xs font-medium"
                  htmlFor="problem-description"
                >
                  Description
                </label>
                <Textarea
                  id="problem-description"
                  className="min-h-48 resize-y bg-background px-3 py-2.5 text-sm/6 md:text-sm/6"
                  placeholder="Given an array of integers nums and an integer target, return the indices of the two numbers that add up to target."
                  aria-required="true"
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={
                    errors.description ? "problem-description-error" : undefined
                  }
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                />
                <FieldError
                  id="problem-description-error"
                  message={errors.description}
                />
              </div>

              <section aria-labelledby="examples-heading">
                <div className="mb-1.5 flex items-center justify-between">
                  <h2 id="examples-heading" className="text-xs font-medium">
                    Examples
                  </h2>
                  <Button type="button" variant="ghost" size="sm" onClick={addExample}>
                    <Plus data-icon="inline-start" />
                    Add example
                  </Button>
                </div>
                <div className="space-y-3">
                  {form.examples.map((example, index) => (
                    <ExampleEditor
                      key={example.id}
                      number={index + 1}
                      example={example}
                      error={errors[`example-${example.id}`]}
                      onChange={(field, value) =>
                        updateExample(example.id, field, value)
                      }
                      onRemove={
                        form.examples.length > 1
                          ? () => removeExample(example.id)
                          : undefined
                      }
                    />
                  ))}
                </div>
              </section>

              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <label
                    className="text-xs font-medium"
                    htmlFor="problem-constraints"
                  >
                    Constraints
                  </label>
                  <span
                    id="problem-constraints-hint"
                    className="text-[11px] text-muted-foreground"
                  >
                    One per line
                  </span>
                </div>
                <Textarea
                  id="problem-constraints"
                  className="min-h-20 resize-y bg-background px-3 py-2 text-xs/5 md:text-xs/5"
                  placeholder={"2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9"}
                  aria-describedby="problem-constraints-hint"
                  value={form.constraints}
                  onChange={(event) =>
                    updateField("constraints", event.target.value)
                  }
                />
              </div>
            </div>

            <aside className="space-y-5 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1 @3xl:border-l @3xl:border-border @3xl:pl-6">
              <fieldset>
                <legend className="mb-1.5 text-xs font-medium">Difficulty</legend>
                <div className="grid grid-cols-3 gap-0.5 rounded-md border border-border bg-muted p-0.5">
                  {DIFFICULTIES.map(({ value, selectedClassName }) => (
                    <label
                      key={value}
                      className={`cursor-pointer rounded-sm py-1.5 text-center text-xs has-focus-visible:ring-2 has-focus-visible:ring-ring ${
                        form.difficulty === value
                          ? `bg-background font-semibold shadow-xs ${selectedClassName}`
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        name="difficulty"
                        value={value}
                        checked={form.difficulty === value}
                        onChange={() => updateField("difficulty", value)}
                      />
                      {value}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-1.5 text-xs font-medium">Visibility</legend>
                <div className="space-y-2">
                  {VISIBILITY_OPTIONS.map(({ value, label, description }) => (
                    <label key={value} className="flex cursor-pointer gap-2 text-xs">
                      <input
                        type="radio"
                        className="mt-0.5 accent-primary"
                        name="visibility"
                        value={value}
                        checked={form.visibility === value}
                        onChange={() => updateField("visibility", value)}
                      />
                      <span>
                        <span className="block font-medium">{label}</span>
                        <span className="block text-muted-foreground">
                          {description}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                  New problems are saved as drafts, so only you can see them.
                </p>
              </fieldset>

              <TagInput
                id="problem-tags"
                label="Tags"
                placeholder="array, hash-map"
                tags={form.tags}
                draft={form.tagDraft}
                onTagsChange={(tags) => updateField("tags", tags)}
                onDraftChange={(draft) => updateField("tagDraft", draft)}
              />

              <TagInput
                id="problem-topics"
                label="Topics"
                placeholder="Arrays, Hashing"
                tags={form.topics}
                draft={form.topicDraft}
                onTagsChange={(topics) => updateField("topics", topics)}
                onDraftChange={(draft) => updateField("topicDraft", draft)}
              />
            </aside>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              {submitError && (
                <p className="mr-auto text-xs text-destructive" role="alert">
                  {submitError}
                </p>
              )}
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="h-9 px-4"
                onClick={() => navigate("/problems")}
              >
                Cancel
              </Button>
              <Button type="submit" size="lg" className="h-9 px-4" title="Ctrl+Enter">
                {isSubmitting ? "Creating…" : "Create problem"}
              </Button>
            </div>
          </div>
        </fieldset>
      </form>
    </div>
  );
}

export default CreateProblemPage;
