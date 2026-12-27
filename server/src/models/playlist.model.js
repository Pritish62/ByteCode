import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },

        description: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500,
        },

        userId: {
            type: String,
            required: true,
        },

        savedProblems: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "SavedProblem",
                },
            ],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

// Retrieve a user's playlists, newest first.
playlistSchema.index({ userId: 1, createdAt: -1 });

// Prevent duplicate SavedProblem references within one playlist
// during document validation.
playlistSchema.path("savedProblems").validate(
    (items) => {
        const ids = items.map((item) => item.toString());
        return ids.length === new Set(ids).size;
    },
    "A problem can only be added once to a playlist."
);

const Playlist =
    mongoose.models.Playlist ||
    mongoose.model("Playlist", playlistSchema);

export default Playlist;