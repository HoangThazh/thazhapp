import { useState, useEffect } from 'react';
import { supabase } from '../utils/supabaseClient';

export default function usePosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const { data: user } = await supabase.auth.getUser();
      
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id(username, avatar_url),
          likes_count:likes(count),
          comments_count:comments(count)
        `)
        .order('created_at', { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      const formattedPosts = data.map(post => ({
        ...post,
        username: post.profiles.username,
        user_avatar: post.profiles.avatar_url,
        current_user_id: user.id,
      }));

      setPosts(formattedPosts);
    } catch (catchError) {
      setError(catchError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return { posts, loading, error, refetch: fetchPosts };
}
