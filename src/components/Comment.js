import React from 'react';
import { StyleSheet, View, Text, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Colors from '../constants/colors';

export default function Comment({ comment }) {
  const navigation = useNavigation();

  const goToProfile = () => {
    navigation.navigate('Profile', { userId: comment.user_id });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={goToProfile}>
        <Image
          source={
            comment.user_avatar
              ? { uri: comment.user_avatar }
              : require('../../assets/default-avatar.png')
          }
          style={styles.avatar}
        />
      </TouchableOpacity>
      <View style={styles.commentContent}>
        <TouchableOpacity onPress={goToProfile}>
          <Text style={styles.username}>{comment.username}</Text>
        </TouchableOpacity>
        <Text style={styles.commentText}>{comment.content}</Text>
        <Text style={styles.timestamp}>
          {new Date(comment.created_at).toLocaleDateString()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.lightGray,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  username: {
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 2,
    color: Colors.text,
  },
  commentText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.darkGray,
    marginTop: 4,
  },
});
