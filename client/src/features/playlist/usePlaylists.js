import { useEffect, useState } from "react";

import { toast } from "../../lib/toast.js";
import {
  createPlaylist,
  deletePlaylist,
  listPlaylists,
  updatePlaylist,
} from "../../services/playlist.api.js";
import { getErrorMessage } from "../collection/errors.js";

const isMissing = (error) => error.response?.status === 404;

// Loads the user's playlists and applies changes to them.
export function usePlaylists() {
  const [playlists, setPlaylists] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchPlaylists = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await listPlaylists();
        if (isCurrentRequest) setPlaylists(response.data?.playlists ?? []);
      } catch (error) {
        if (isCurrentRequest) {
          setLoadError(getErrorMessage(error, "Something went wrong."));
        }
      } finally {
        if (isCurrentRequest) setIsLoading(false);
      }
    };

    fetchPlaylists();

    return () => {
      isCurrentRequest = false;
    };
  }, [retryKey]);

  const dropPlaylist = (id) => {
    setPlaylists((current) => current.filter((playlist) => playlist._id !== id));
  };

  // Errors are thrown so the dialogs can show them and keep the typed text.
  const addPlaylist = async (values) => {
    const response = await createPlaylist(values);
    const { playlist } = response.data;

    setPlaylists((current) => [playlist, ...current]);
    toast.add({ type: "success", title: "Playlist created", description: playlist.name });
  };

  const editPlaylist = async (id, values) => {
    try {
      const response = await updatePlaylist(id, values);
      // The list holds entry IDs, so only the edited fields are merged in.
      const { name, description, updatedAt } = response.data.playlist;

      setPlaylists((current) =>
        current.map((playlist) =>
          playlist._id === id ? { ...playlist, name, description, updatedAt } : playlist,
        ),
      );
      toast.add({ type: "success", title: "Playlist updated", description: name });
    } catch (error) {
      if (!isMissing(error)) throw error;
      // Deleted elsewhere, such as in another tab.
      dropPlaylist(id);
      toast.add({ type: "info", title: "That playlist was already deleted" });
    }
  };

  const removePlaylist = async (playlist) => {
    try {
      await deletePlaylist(playlist._id);
    } catch (error) {
      if (!isMissing(error)) throw error;
    }

    dropPlaylist(playlist._id);
    toast.add({ type: "success", title: "Playlist deleted", description: playlist.name });
  };

  return {
    playlists,
    isLoading,
    loadError,
    reload: () => setRetryKey((key) => key + 1),
    addPlaylist,
    editPlaylist,
    removePlaylist,
  };
}
