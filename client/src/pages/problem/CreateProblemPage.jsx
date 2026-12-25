import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { createProblem } from "../../services/problem.api.js";

const initialTestCase = () => ({
  input: "",
  expectedOutput: "",
});

const parseCommaSeparated = (value) => [
  ...new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  ),
];

const parseLines = (value) =>
  value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);

const getErrorMessage = (error) =>
  error.response?.data?.errors?.[0]?.message ||
  error.response?.data?.message ||
  error.message ||
  "Unable to create the problem. Please try again.";

const inputClassName =
  "w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

function FieldLabel({ children, htmlFor, optional = false }) {
  return (
    <label className="mb-2 block text-sm font-medium" htmlFor={htmlFor}>
      {children}
      {optional && (
        <span className="ml-2 text-xs font-normal text-muted-foreground">
          Optional
        </span>
      )}
    </label>
  );
}

function CreateProblemPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    difficulty: "Easy",
    tags: "",
    topics: "",
    constraints: "",
    visibility: "public",
    sampleTestCases: [initialTestCase()],
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const updateTestCase = (index, field, value) => {
    setForm((current) => ({
      ...current,
      sampleTestCases: current.sampleTestCases.map((testCase, testCaseIndex) =>
        testCaseIndex === index ? { ...testCase, [field]: value } : testCase,
      ),
    }));
  };

  const addTestCase = () => {
    setForm((current) => ({
      ...current,
      sampleTestCases: [...current.sampleTestCases, initialTestCase()],
    }));
  };

  const removeTestCase = (index) => {
    setForm((current) => ({
      ...current,
      sampleTestCases: current.sampleTestCases.filter(
        (_, testCaseIndex) => testCaseIndex !== index,
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required.");
      return;
    }

    const sampleTestCases = form.sampleTestCases
      .filter(
        (testCase) =>
          testCase.input.trim() || testCase.expectedOutput.trim(),
      )
      .map((testCase) => ({
        input: testCase.input.trim(),
        expectedOutput: testCase.expectedOutput.trim(),
      }));

    if (
      sampleTestCases.some(
        (testCase) => !testCase.input || !testCase.expectedOutput,
      )
    ) {
      setError("Each sample test case needs both an input and expected output.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await createProblem({
        title: form.title.trim(),
        description: form.description.trim(),
        difficulty: form.difficulty,
        tags: parseCommaSeparated(form.tags),
        topics: parseCommaSeparated(form.topics),
        constraints: parseLines(form.constraints),
        sampleTestCases,
        isPublic: form.visibility === "public",
      });
      const createdProblem = response.data?.problem;
      const problemId = createdProblem?._id || createdProblem?.id;

      navigate(problemId ? `/problems/${problemId}` : "/problems", {
        replace: true,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <button
        type="button"
        className="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/problems")}
      >
        <ArrowLeft className="size-4" />
        Back to problems
      </button>

      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create a problem
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add the problem statement, classification, and sample test cases.
        </p>
      </header>

      <form onSubmit={handleSubmit}>
        {error && (
          <div
            className="mb-5 flex items-start gap-3 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          <section className="p-5 sm:p-6">
            <h2 className="text-base font-semibold">Basic information</h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_180px]">
              <div>
                <FieldLabel htmlFor="problem-title">Title</FieldLabel>
                <input
                  id="problem-title"
                  className={`${inputClassName} h-10`}
                  maxLength={200}
                  placeholder="Two Sum"
                  required
                  disabled={isSubmitting}
                  value={form.title}
                  onChange={(event) =>
                    updateField("title", event.target.value)
                  }
                />
              </div>

              <div>
                <FieldLabel htmlFor="problem-difficulty">
                  Difficulty
                </FieldLabel>
                <select
                  id="problem-difficulty"
                  className={`${inputClassName} h-10`}
                  disabled={isSubmitting}
                  value={form.difficulty}
                  onChange={(event) =>
                    updateField("difficulty", event.target.value)
                  }
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <FieldLabel htmlFor="problem-description">
                Description
              </FieldLabel>
              <textarea
                id="problem-description"
                className={`${inputClassName} min-h-52 resize-y py-3 leading-6`}
                placeholder="Describe the problem, input, and expected result."
                required
                disabled={isSubmitting}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
              />
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <h2 className="text-base font-semibold">Classification</h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="problem-tags" optional>
                  Tags
                </FieldLabel>
                <input
                  id="problem-tags"
                  className={`${inputClassName} h-10`}
                  placeholder="array, interview, optimization"
                  disabled={isSubmitting}
                  value={form.tags}
                  onChange={(event) => updateField("tags", event.target.value)}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Separate values with commas.
                </p>
              </div>

              <div>
                <FieldLabel htmlFor="problem-topics" optional>
                  Topics
                </FieldLabel>
                <input
                  id="problem-topics"
                  className={`${inputClassName} h-10`}
                  placeholder="Data Structures, Algorithms"
                  disabled={isSubmitting}
                  value={form.topics}
                  onChange={(event) =>
                    updateField("topics", event.target.value)
                  }
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Separate values with commas.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <FieldLabel htmlFor="problem-constraints" optional>
                Constraints
              </FieldLabel>
              <textarea
                id="problem-constraints"
                className={`${inputClassName} min-h-32 resize-y py-3 font-mono text-xs leading-6`}
                placeholder={"2 <= nums.length <= 10000\n-10^9 <= nums[i] <= 10^9"}
                disabled={isSubmitting}
                value={form.constraints}
                onChange={(event) =>
                  updateField("constraints", event.target.value)
                }
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Enter one constraint per line.
              </p>
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold">Sample test cases</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Empty test cases will be ignored.
                </p>
              </div>
              <button
                type="button"
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
                disabled={isSubmitting}
                onClick={addTestCase}
              >
                <Plus className="size-4" />
                Add
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {form.sampleTestCases.map((testCase, index) => (
                <div
                  key={`sample-${index + 1}`}
                  className="rounded-md border border-border bg-muted/20 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-sm font-medium">Example {index + 1}</p>
                    <button
                      type="button"
                      className="grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                      aria-label={`Remove example ${index + 1}`}
                      disabled={
                        isSubmitting || form.sampleTestCases.length === 1
                      }
                      onClick={() => removeTestCase(index)}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel htmlFor={`sample-input-${index}`} optional>
                        Input
                      </FieldLabel>
                      <textarea
                        id={`sample-input-${index}`}
                        className={`${inputClassName} min-h-28 resize-y py-3 font-mono text-xs leading-5`}
                        placeholder="[2, 7, 11, 15], target = 9"
                        disabled={isSubmitting}
                        value={testCase.input}
                        onChange={(event) =>
                          updateTestCase(index, "input", event.target.value)
                        }
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor={`sample-output-${index}`} optional>
                        Expected output
                      </FieldLabel>
                      <textarea
                        id={`sample-output-${index}`}
                        className={`${inputClassName} min-h-28 resize-y py-3 font-mono text-xs leading-5`}
                        placeholder="[0, 1]"
                        disabled={isSubmitting}
                        value={testCase.expectedOutput}
                        onChange={(event) =>
                          updateTestCase(
                            index,
                            "expectedOutput",
                            event.target.value,
                          )
                        }
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="p-5 sm:p-6">
            <h2 className="text-base font-semibold">Visibility</h2>

            <div className="mt-5 max-w-sm">
              <FieldLabel htmlFor="problem-visibility">
                Who can see this problem?
              </FieldLabel>
              <select
                id="problem-visibility"
                className={`${inputClassName} h-10`}
                disabled={isSubmitting}
                value={form.visibility}
                onChange={(event) =>
                  updateField("visibility", event.target.value)
                }
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Public problems become visible to others after publishing.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            className="h-10 rounded-md border border-border px-4 text-sm font-medium hover:bg-muted disabled:opacity-50"
            disabled={isSubmitting}
            onClick={() => navigate("/problems")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
          >
            <Save className="size-4" />
            {isSubmitting ? "Creating…" : "Create problem"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateProblemPage;
