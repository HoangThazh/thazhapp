import React, { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, Text } from 'react-native';
import { supabase } from '../utils/supabaseClient';
import ProfileHeader from '../components/ProfileHeader';
import Post from '../components/Post';
import Loading from '../components/Loading';
import Colors from '../constants/colors';

export default function ProfileScreen({ route, navigation }) {
  const { userId } = route.params || {};
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isCurrentUser, setIsCurrentUser] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  const fetchProfile = async () => {
    try {
      const { data: currentUser } = await supabase.auth.getUser();
      
      // Determine if we're viewing our own profile
      const profileId = userId || currentUser?.id;
      setIsCurrentUser(!userId || userId === currentUser?.id);

      // Fetch the profile data
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          *,
          posts_count:posts(count),
          followers_count:followers(count),
          following_count:following(count)
        `)
        .eq('id', profileId)
        .single();

      if (profileError) throw profileError;
      setProfile(profileData);

      // Check if current user is following this profile
      if (!isCurrentUser && currentUser) {
        const { data: followData, error: followError } = await supabase
          .from('follows')
          .select('*')
          .eq('follower_id', currentUser.id)
          .eq('following_id', profileId);

        if (followError) throw followError;
        setIsFollowing(followData && followData.length > 0);
      }

      // Fetch user's posts
      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select(`
          *,
          profiles:user_id(username, avatar_url),
          likes_count:likes(count),
          comments_count:comments(count)
        `)
        .eq('user_id', profileId)
        .order('created_at', { ascending: false });

      if (postsError) throw postsError;

      const formattedPosts = postsData.map(post => ({
        ...post,
        username: post.profiles.username,
        user_avatar: post.profiles.avatar_url,
        current_user_id: currentUser?.id,
      }));

      setPosts(formattedPosts);
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleFollowPress = async () => {
    try {
      const { data: currentUser } = await supabase.auth.getUser();
      
      if (!currentUser) return;

      if (isFollowing) {
        // Unfollow
        await supabase
          .from('follows')
          .delete()
          .match({ follower_id: currentUser.id, following_id: userId });
      } else {
        // Follow
        await supabase
          .from('follows')
          .insert({ follower_id: currentUser.id, following_id: userId });
      }
      
      // Refresh profile to update counts
      setIsFollowing(!isFollowing);
      fetchProfile();
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchProfile();
  };

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Post post={item} onRefresh={onRefresh} />}
        ListHeaderComponent={
          profile && (
            <ProfileHeader
              profile={profile}
              isCurrentUser={isCurrentUser}
              onFollowPress={handleFollowPress}
              isFollowing={isFollowing}
            />
          )
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No posts yet.</Text>
          </View>
        }
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    paddingBottom: 16,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: Colors.darkGray,
  },
});
