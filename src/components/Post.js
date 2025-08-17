import React, { useState } from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../constants/colors';
import { supabase } from '../utils/supabaseClient';

export default function Post({ post, onRefresh }) {
  const navigation = useNavigation();
  const [liked, setLiked] = useState(post.user_has_liked || false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);

  const handleLike = async () => {
    try {
      if (liked) {
        await supabase
          .from('likes')
          .delete()
          .match({ user_id: post.current_user_id, post_id: post.id });
        setLikesCount(likesCount - 1);
      } else {
        await supabase
          .from('likes')
          .insert({ user_id: post.current_user_id, post_id: post.id });
        setLikesCount(likesCount + 1);
      }
      setLiked(!liked);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const goToComments = () => {
    navigation.navigate('Comments', { postId: post.id });
  };

  const goToProfile = () => {
    navigation.navigate('Profile', { userId: post.user_id });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goToProfile} style={styles.userInfo}>
          <Image
            source={
              post.user_avatar
                ? { uri: post.user_avatar }
                : require('../../assets/default-avatar.png')
            }
            style={styles.avatar}
          />
          <Text style={styles.username}>{post.username}</Text>
        </TouchableOpacity>
      </View>

      {post.image_url && (
        <Image source={{ uri: post.image_url }} style={styles.postImage} />
      )}

      <View style={styles.content}>
        <Text style={styles.caption}>{post.content}</Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
          <Text style={liked ? styles.likedText : styles.actionText}>
            ♥ {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goToComments} style={styles.actionButton}>
          <Text style={styles.actionText}>
            💬 {post.comments_count || 0} {post.comments_count === 1 ? 'Comment' : 'Comments'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  username: {
    fontWeight: 'bold',
    fontSize: 16,
    color: Colors.text,
  },
  postImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  content: {
    padding: 12,
  },
  caption: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.lightGray,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionText: {
    color: Colors.darkGray,
    fontSize: 14,
  },
  likedText: {
    color: Colors.error,
    fontSize: 14,
  },
});
