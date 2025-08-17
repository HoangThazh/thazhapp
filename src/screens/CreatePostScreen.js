import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Image,
  TouchableOpacity,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from '../utils/supabaseClient';
import Colors from '../constants/colors';
import Button from '../components/Button';

export default function CreatePostScreen({ navigation }) {
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
    if (!content.trim() && !image) {
      Alert.alert('Error', 'Please add some content or an image to post');
      return;
    }

    setUploading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      if (!userData) {
        throw new Error('User not authenticated');
      }

      let imageUrl = null;

      // Upload image if selected
      if (image) {
        const formData = new FormData();
        const fileExt = image.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${userData.id}/${fileName}`;

        formData.append('file', {
          uri: image,
          name: fileName,
          type: `image/${fileExt}`,
        });

        const { data, error } = await supabase.storage
          .from('post-images')
          .upload(filePath, formData);

        if (error) throw error;

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('post-images')
          .getPublicUrl(filePath);

        imageUrl = urlData.publicUrl;
      }

      // Create post in database
      const { error } = await supabase.from('posts').insert([
        {
          user_id: userData.id,
          content,
          image_url: imageUrl,
        },
      ]);

      if (error) throw error;

      // Reset form and navigate back
      setContent('');
      setImage(null);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error creating post', error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="What's on your mind?"
            value={content}
            onChangeText={setContent}
            multiline
            numberOfLines={5}
          />

          {image && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.previewImage} />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => setImage(null)}
              >
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.mediaButton}
              onPress={pickImage}
              disabled={uploading}
            >
              <Text style={styles.mediaButtonText}>Add Photo</Text>
            </TouchableOpacity>

            <Button
              title={uploading ? 'Posting...' : 'Post'}
              onPress={handlePost}
              disabled={uploading}
              style={styles.postButton}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  form: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: Colors.card,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  imageContainer: {
    marginTop: 16,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actions: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mediaButton: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  mediaButtonText: {
    color: Colors.primary,
    fontWeight: '500',
  },
  postButton: {
    minWidth: 100,
  },
});
