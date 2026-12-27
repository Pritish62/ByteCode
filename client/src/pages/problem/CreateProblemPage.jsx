import { Link, useNavigate } from "react-router-dom";

import ProblemForm from "../../components/problem/ProblemForm.jsx";
import { createProblem } from "../../services/problem.api.js";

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

function CreateProblemPage() {
  const navigate = useNavigate();

  // ProblemForm shows the error if this throws.
  const create = async (payload) => {
    const response = await createProblem(payload);
    const problemId = response.data?.problem?._id;

    navigate(problemId ? `/problems/${problemId}` : "/problems", {
      replace: true,
    });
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

      <ProblemForm
        submitLabel="Create problem"
        submittingLabel="Creating…"
        visibilityHint="New problems are saved as drafts, so only you can see them."
        getErrorMessage={getErrorMessage}
        onSubmit={create}
        onCancel={() => navigate("/problems")}
      />
    </div>
  );
}

export default CreateProblemPage;
