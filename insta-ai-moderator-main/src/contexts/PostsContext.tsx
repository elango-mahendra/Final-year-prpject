import { createContext, useContext, useState, ReactNode } from "react";
import { Post, Comment, posts as initialPosts } from "@/data/mockData";

interface PostsContextType {
  posts: Post[];
  addPost: (post: Post) => void;
  addComment: (postId: string, comment: Comment) => void;
}

const PostsContext = createContext<PostsContextType | undefined>(undefined);

export const PostsProvider = ({ children }: { children: ReactNode }) => {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  const addPost = (post: Post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const addComment = (postId: string, comment: Comment) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
      )
    );
  };

  return (
    <PostsContext.Provider value={{ posts, addPost, addComment }}>
      {children}
    </PostsContext.Provider>
  );
};

export const usePosts = () => {
  const ctx = useContext(PostsContext);
  if (!ctx) throw new Error("usePosts must be used within PostsProvider");
  return ctx;
};
