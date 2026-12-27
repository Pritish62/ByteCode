import { useEffect, useState } from "react";

import { toast } from "../../lib/toast.js";
import {
  addSavedProblem,
  deletePlaylist,
  getPlaylist,
  removeSavedProblem,
  updatePlaylist,
} from "../../services/playlist.api.js";
import { getErrorMessage } from "../collection/errors.js";

const isMissing = (error) => error.response?.status === 404;
// The API answers 400 for a malformed ID and 404 for a missing or foreign one.
const isUnknownId = (error) => [400, 404].includes(error.response?.status);

const describe = (error) =>
  error.response?.status >= 500
    ? "Try again in a moment."
    : getErrorMessage(error, "Try again.");

// Loads one playlist with its entries and applies changes to it.
export function usePlaylist(id) {
  const [playlist, setPlaylist] = useState(null);
  // "loading", "ready", "not-found" or "error"
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchPlaylist = async () => {
      setStatus("loading");

      try {
        const response = await getPlaylist(id);
        if (!isCurrentRequest) return;
        setPlaylist(response.data.playlist);
        setStatus("ready");
      } catch (error) {
        if (!isCurrentRequest) return;
        if (isUnknownId(error)) {
          setStatus("not-found");
          return;
        }
        setLoadError(describe(error));
        setStatus("error");
      }
    };

    fetchPlaylist();

    return () => {
      isCurrentRequest = false;
    };
  }, [id, retryKey]);

  // Reads the playlist again, without a loading screen, after it was found to
  // have changed elsewhere.
  const resync = async () => {
    try {
      const response = await getPlaylist(id);
      setPlaylist(response.data.playlist);
    } catch (error) {
      if (isUnknownId(error)) setStatus("not-found");
    }
  };

  const editPlaylist = async (values) => {
    try {
      const response = await updatePlaylist(id, values);
      const { name, description, updatedAt } = response.data.playlist;

      setPlaylist((current) => ({ ...current, name, description, updatedAt }));
      toast.add({ type: "success", title: "Playlist updated", description: name });
    } catch (error) {
      if (!isMissing(error)) throw error;
      setStatus("not-found");
    }
  };

  const removePlaylist = async () => {
    try {
      await deletePlaylist(id);
    } catch (error) {
      if (!isMissing(error)) throw error;
    }

    toast.add({ type: "success", title: "Playlist deleted", description: playlist.name });
  };

  // Adds entries one request at a time, which keeps them in the given order, and
  // then reads the playlist again. itemIds are SavedProblem IDs (item._id).
  // Returns what happened to each, so the dialog can report it.
  const addItems = async (itemIds, onProgress) => {
    const result = { added: [], present: [], missing: [], failed: [], error: null };
    let latest = null;

    for (const [index, itemId] of itemIds.entries()) {
      onProgress?.(index + 1);

      try {
        const response = await addSavedProblem(id, itemId);
        latest = response.data.playlist;
        result.added.push(itemId);
      } catch (error) {
        if (error.response?.status === 409) {
          result.present.push(itemId); // already in the playlist
        } else if (error.response?.data?.code === "COLLECTION_ENTRY_NOT_FOUND") {
          result.missing.push(itemId); // deleted from the collection meanwhile
        } else {
          // The server or the playlist is at fault, so the rest would fail too.
          result.error = error;
          result.failed = itemIds.slice(index);
          break;
        }
      }
    }

    if (latest) setPlaylist(latest); // shows the additions even if the next read fails
    await resync();
    return result;
  };

  // itemId is the SavedProblem ID (item._id), never the Problem ID.
  const removeItem = async (itemId) => {
    try {
      const response = await removeSavedProblem(id, itemId);
      const { updatedAt } = response.data.playlist;

      setPlaylist((current) => ({
        ...current,
        updatedAt,
        savedProblems: current.savedProblems.filter((entry) => entry._id !== itemId),
      }));
      toast.add({ type: "success", title: "Removed from playlist" });
    } catch (error) {
      if (isMissing(error)) {
        await resync(); // removed elsewhere, or the playlist was deleted
        return;
      }
      toast.add({
        type: "error",
        title: "Couldn't remove the problem",
        description: describe(error),
        priority: "high",
      });
    }
  };

  return {
    playlist,
    status,
    loadError,
    reload: () => setRetryKey((key) => key + 1),
    editPlaylist,
    removePlaylist,
    addItems,
    removeItem,
  };
}
