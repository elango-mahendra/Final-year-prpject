import Stories from "@/components/instagram/Stories";
import FeedPost from "@/components/instagram/FeedPost";
import Layout from "@/components/instagram/Layout";
import { usePosts } from "@/contexts/PostsContext";

const Index = () => {
  const { posts } = usePosts();

  return (
    <Layout>
      <div className="max-w-[630px] mx-auto">
        <Stories />
        <div>
          {posts.map((post) => (
            <FeedPost key={post.id} post={post} />
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Index;
