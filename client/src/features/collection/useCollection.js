import { useEffect, useState } from "react";

import { toast } from "../../lib/toast.js";
import {
  deleteCollection,
  listCollection,
  updateCollection,
} from "../../services/collection.api.js";
import { getErrorMessage } from "./errors.js";

const isMissing = (error) => error.response?.status === 404;

// Loads the user's collection and applies changes to it.
export function useCollection() {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchCollection = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        // The whole collection is loaded once; filtering happens in the browser.
        const response = await listCollection();
        if (isCurrentRequest) setEntries(response.data?.collection ?? []);
      } catch (error) {
        if (isCurrentRequest) {
          setLoadError(getErrorMessage(error, "Something went wrong."));
        }
      } finally {
        if (isCurrentRequest) setIsLoading(false);
      }
    };

    fetchCollection();

    return () => {
      isCurrentRequest = false;
    };
  }, [retryKey]);

  // Only the changed field is merged, so two quick edits cannot undo each other.
  const patchEntry = (id, changes) => {
    setEntries((current) =>
      current.map((entry) => (entry._id === id ? { ...entry, ...changes } : entry)),
    );
  };

  const dropEntry = (id) => {
    setEntries((current) => current.filter((entry) => entry._id !== id));
  };

  // For an entry that was deleted elsewhere, such as in another tab.
  const forgetEntry = (id) => {
    dropEntry(id);
    toast.add({ type: "info", title: "That entry was already removed" });
  };

  // Shown right away, and rolled back if the server rejects it.
  const changeStatus = async (row, practiceStatus) => {
    patchEntry(row.id, { practiceStatus });

    try {
      await updateCollection(row.id, { practiceStatus });
    } catch (error) {
      if (isMissing(error)) {
        forgetEntry(row.id);
        return;
      }
      patchEntry(row.id, { practiceStatus: row.status });
      toast.add({
        type: "error",
        title: "Couldn't update the status",
        description: getErrorMessage(error, "Try again."),
        priority: "high",
      });
    }
  };

  // Other errors are thrown so the editor can show them and keep the text.
  const saveNotes = async (row, notes) => {
    try {
      const response = await updateCollection(row.id, { notes });
      patchEntry(row.id, { notes: response.data.collectionItem.notes });
    } catch (error) {
      if (!isMissing(error)) throw error;
      forgetEntry(row.id);
    }
  };

  // Deletes the saved entry only. The original Problem is never touched.
  const removeEntry = async (row) => {
    try {
      await deleteCollection(row.id);
    } catch (error) {
      if (!isMissing(error)) throw error;
    }

    dropEntry(row.id);
    toast.add({
      type: "success",
      title: "Removed from your collection",
      description: row.title || undefined,
    });
  };

  return {
    entries,
    isLoading,
    loadError,
    reload: () => setRetryKey((key) => key + 1),
    addEntry: (entry) => setEntries((current) => [entry, ...current]),
    changeStatus,
    saveNotes,
    removeEntry,
  };
}
