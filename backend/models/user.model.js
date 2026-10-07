import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,
      enum: ["student", "jobseeker", "recruiter"],
      default: "jobseeker",
    },

    // Student skills
    skills: [
      {
        type: String,
      },
    ],

    // Student education
    education: {
      type: String,
      default: "",
    },

    // Resume
    resume: {
      type: String,
      default: "",
    },

    // Profile photo
    profilePhoto: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;