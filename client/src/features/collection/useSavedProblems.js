import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { toast } from "../../lib/toast.js";
import {
  createCollection,
  listCollection,
} from "../../services/collection.api.js";

const withId = (ids, id) => new Set(ids).add(id);
const withoutId = (ids, id) => new Set([...ids].filter((item) => item !== id));

// Tracks which platform problems are in the user's collection and saves new ones.
export function useSavedProblems() {
  const navigate = useNavigate();
  const [savedIds, setSavedIds] = useState(() => new Set());
  const [savingIds, setSavingIds] = useState(() => new Set());

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchSaved = async () => {
      try {
        const response = await listCollection({ sourceType: "platform" });
        const ids = response.data.collection
          .map((entry) => entry.problemId?._id)
          .filter(Boolean);

        // Merged, so a save made while this was loading is not lost.
        if (isCurrentRequest) {
          setSavedIds((current) => new Set([...current, ...ids]));
        }
      } catch {
        // The buttons still work: saving an already saved problem returns 409.
      }
    };

    fetchSaved();

    return () => {
      isCurrentRequest = false;
    };
  }, []);

  const notify = (type, title, problem) => {
    const id = toast.add({
      type,
      title,
      description: problem.title,
      actionProps: {
        children: "View",
        onClick: () => {
          toast.close(id);
          navigate("/collection");
        },
      },
    });
  };

  const save = async (problem) => {
    const problemId = problem._id;
    if (savedIds.has(problemId) || savingIds.has(problemId)) return;

    setSavingIds((current) => withId(current, problemId));

    try {
      await createCollection({ sourceType: "platform", problemId });
      setSavedIds((current) => withId(current, problemId));
      notify("success", "Saved to My Collection", problem);
    } catch (error) {
      if (error.response?.status === 409) {
        setSavedIds((current) => withId(current, problemId));
        notify("info", "Already in your collection", problem);
      } else {
        toast.add({
          type: "error",
          title: "Couldn't save the problem",
          description:
            error.response?.data?.message || "Check your connection and try again.",
          priority: "high",
        });
      }
    } finally {
      setSavingIds((current) => withoutId(current, problemId));
    }
  };

  return {
    isSaved: (problemId) => savedIds.has(problemId),
    isSaving: (problemId) => savingIds.has(problemId),
    save,
  };
}
