import React, { useState } from "react";
import { useAuth } from "../AuthContext";
import { useAppContext } from "../AppContext";
import { useNavigate } from "react-router-dom";
import { createPost } from "../api/posts";
import Logo from "../Components/Logo/Logo";

async function uploadImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("http://localhost:8060/api/images/upload", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to upload image");
  const data = await res.json();
  return data.url;
}

const CATEGORIES = [
  "Web Development",
  "Machine Learning",
  "Cybersecurity",
  "Artificial Intelligence",
  "DevOps",
  "Game Development",
  "Data Science",
  "Blockchain",
  "IoT",
  "Cloud Computing"
];

const PostProject = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { fetchUserPosts } = useAppContext();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    stack: "",
    image: null,
    category: "Web Development",
    content: ""
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setForm((f) => ({ ...f, image: files[0] }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setError("You must be logged in to post.");
      return;
    }
    if (!form.content || form.content.trim() === "") {
      setError("Project content is required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setSuccess(false);
    
    let imageUrl = null;
    if (form.image) {
      try {
        imageUrl = await uploadImage(form.image);
      } catch (err) {
        setError("Image upload failed.");
        setSubmitting(false);
        return;
      }
    }

    const postData = {
      pname: form.name,
      pdescription: form.description,
      pStack: form.stack,
      pimage: imageUrl,
      pCategory: form.category,
      content: form.content
    };

    try {
      await createPost(postData, user.id);
      setSuccess(true);
      fetchUserPosts(user.id);
      setTimeout(() => {
        navigate("/profile");
      }, 1200);
      setForm({ name: "", description: "", stack: "", image: null, category: "Web Development", content: "" });
    } catch (err) {
      if (err.message.includes("403")) {
        setError("Forbidden: You are not authorized to create posts. Please login.");
      } else {
        setError("Failed to post. Try again.");
      }
    }
    setSubmitting(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#07031c] via-slate-700 to-black">
      <div className="bg-gray-900/90 backdrop-blur-sm p-8 rounded-xl shadow-lg w-full max-w-2xl border-2 border-slate-500">
        <Logo />
        <h2 className="text-2xl font-bold text-slate-200 mb-6 text-center">Post a New Project</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="name"
              placeholder="Project Name"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="content"
              placeholder="Project Content"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.content}
              onChange={handleChange}
              required
            />
          </div>

          <textarea
            name="description"
            placeholder="Project Description"
            className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[100px] resize-y"
            value={form.description}
            onChange={handleChange}
            required
          />

          <div className="grid grid-cols-3 gap-4">
            <input
              type="text"
              name="stack"
              placeholder="Tech Stack (e.g., React, Node.js)"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.stack}
              onChange={handleChange}
            />
            
            <select
              name="category"
              className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.category}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-gray-800">
                  {cat}
                </option>
              ))}
            </select>

            <div>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-green-500 file:text-white hover:file:bg-green-600"
              />
            </div>
          </div>

          {error && <div className="text-red-400 text-sm">{error}</div>}

          <button
            type="submit"
            className="w-full py-2 bg-gradient-to-r from-green-500 to-blue-500 hover:opacity-90 rounded-lg shadow-md transition text-white font-medium"
            disabled={submitting}
          >
            {submitting ? "Posting..." : "Post Project"}
          </button>

          {success && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="bg-gray-900 rounded-lg p-6 border border-gray-800 text-green-400 text-center">
                <p className="text-lg font-semibold mb-2">Project posted successfully!</p>
                <p className="text-gray-400">Redirecting to your profile...</p>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default PostProject;