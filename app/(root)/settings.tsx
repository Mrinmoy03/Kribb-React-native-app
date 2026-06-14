import { useSupabase } from "@/hooks/useSupabase";
import { useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useColorScheme } from "nativewind";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  const router = useRouter();
  const { user } = useUser();
  const authSupabase = useSupabase();
  const { colorScheme, setColorScheme } = useColorScheme();

  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [isSaving, setIsSaving] = useState(false);

  // Other mock settings
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(false);

  const handleSaveProfile = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert("Validation Error", "First and last name are required.");
      return;
    }

    setIsSaving(true);
    try {
      // 1. Update Clerk
      await user?.update({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      // 2. Update Supabase
      const { error } = await authSupabase
        .from("users")
        .update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
        })
        .eq("clerk_id", user?.id);

      if (error) throw error;

      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-slate-900">
      <KeyboardAvoidingView
        behavior="padding"
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center px-5 pt-4 pb-3 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900">
          <TouchableOpacity onPress={() => router.back()} className="mr-4 p-1">
            <Ionicons name="arrow-back" size={24} color={colorScheme === 'dark' ? 'white' : 'black'} />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-gray-900 dark:text-white">Settings</Text>
        </View>

        <ScrollView className="flex-1 px-5 pt-5">
          {/* Profile Section */}
          <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wider">
            Personal Information
          </Text>

          <View className="bg-white dark:bg-slate-800 rounded-2xl p-4 mb-8 shadow-sm">
            <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              First Name
            </Text>
            <TextInput
              className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-4 text-gray-900 dark:text-white"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First Name"
              placeholderTextColor="#9CA3AF"
            />

            <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Last Name
            </Text>
            <TextInput
              className="bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-3 mb-6 text-gray-900 dark:text-white"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last Name"
              placeholderTextColor="#9CA3AF"
            />

            <TouchableOpacity
              onPress={handleSaveProfile}
              disabled={isSaving}
              className="bg-blue-600 rounded-xl py-3.5 items-center justify-center flex-row"
            >
              {isSaving ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text className="text-white font-bold text-base">Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Preferences Section */}
          <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wider">
            Preferences
          </Text>

          <View className="bg-white dark:bg-slate-800 rounded-2xl p-2 mb-8 shadow-sm">
            {/* Theme Toggle */}
            <View className="flex-row items-center justify-between p-3 border-b border-gray-100 dark:border-slate-700">
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
                  <Ionicons name={colorScheme === 'dark' ? 'moon' : 'sunny'} size={18} color="#2563EB" />
                </View>
                <Text className="text-base font-medium text-gray-800 dark:text-gray-200">Dark Mode</Text>
              </View>
              <Switch
                value={colorScheme === 'dark'}
                onValueChange={(val) => setColorScheme(val ? 'dark' : 'light')}
                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                thumbColor="#fff"
              />
            </View>

            {/* Notifications Toggle */}
            <View className="flex-row items-center justify-between p-3 border-b border-gray-100 dark:border-slate-700">
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
                  <Ionicons name="notifications" size={18} color="#2563EB" />
                </View>
                <Text className="text-base font-medium text-gray-800 dark:text-gray-200">Push Notifications</Text>
              </View>
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                thumbColor="#fff"
              />
            </View>

            {/* Email Updates Toggle */}
            <View className="flex-row items-center justify-between p-3">
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center">
                  <Ionicons name="mail" size={18} color="#2563EB" />
                </View>
                <Text className="text-base font-medium text-gray-800 dark:text-gray-200">Email Updates</Text>
              </View>
              <Switch
                value={emailUpdates}
                onValueChange={setEmailUpdates}
                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                thumbColor="#fff"
              />
            </View>
          </View>

          {/* Account Management */}
          <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-4 uppercase tracking-wider">
            Account Management
          </Text>

          <View className="bg-white dark:bg-slate-800 rounded-2xl p-2 mb-12 shadow-sm">
            <TouchableOpacity
              onPress={() => Alert.alert('Confirm Delete', 'Are you sure you want to delete your account? This action cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive' }])}
              className="flex-row items-center justify-between p-3"
            >
              <View className="flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-red-50 dark:bg-red-900/30 items-center justify-center">
                  <Ionicons name="trash" size={18} color="#EF4444" />
                </View>
                <Text className="text-base font-medium text-red-500">Delete Account</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#D1D5DB" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
