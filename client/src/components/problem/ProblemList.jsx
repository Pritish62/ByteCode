import ProblemCard from "./ProblemCard.jsx";
import ProblemTable from "./ProblemTable.jsx";

// ProblemCards on small screens, and ProblemTable from `md` up.
function ProblemList({ problems, saved }) {
  return (
    <>
      <div className="grid gap-4 md:hidden">
        {problems.map((problem) => (
          <ProblemCard
            key={problem._id || problem.id}
            problem={problem}
            saved={saved}
          />
        ))}
      </div>
      <div className="hidden md:block">
        <ProblemTable problems={problems} saved={saved} />
      </div>
    </>
  );
}

export default ProblemList;
