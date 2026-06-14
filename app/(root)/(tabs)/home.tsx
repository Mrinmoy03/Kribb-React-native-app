import FeaturedCard from "@/components/FeaturedCard";
import PropertyCard from "@/components/PropertyCard";
import { supabase } from "@/lib/supabase";
import { Property } from "@/types";
import { useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { useFilterStore } from "@/store/filterStore";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { user } = useUser();
  const router = useRouter();

  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
      ? "Good afternoon"
      : "Good evening";

  const [searchQuery, setSearchQuery] = useState("");
  const { setSearch } = useFilterStore();

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setSearch(searchQuery);
    }
    router.push("/(root)/(tabs)/search");
  };

  const [featured, setFeatured] = useState<Property[]>([]);
  const [recommended, setRecommended] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchProperties();
    }, [])
  );

  const fetchProperties = async () => {
    setLoading(true);

    const { data: featuredData } = await supabase
      .from("properties")
      .select("*")
      .eq("is_featured", true)
      .order("created_at", { ascending: false });

    const { data: recommendedData } = await supabase
      .from("properties")
      .select("*")
      .eq("is_featured", false)
      .order("created_at", { ascending: false });

    setFeatured(featuredData ?? []);
    setRecommended(recommendedData ?? []);
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC] dark:bg-slate-900">
      <FlatList
        data={recommended}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View className="flex-row items-center justify-between px-5 pt-4 pb-6">
              <Image
                source={require("../../../assets/images/kribb.png")}
                style={{ width: 90, height: 36 }}
                resizeMode="contain"
              />
              <View className="items-end">
                <Text className="text-slate-500 dark:text-slate-400 text-xs font-medium tracking-wide">
                  {greeting} 👋
                </Text>
                <Text className="text-slate-800 dark:text-white text-lg font-extrabold">
                  {user?.firstName ?? "User"}
                </Text>
              </View>
            </View>

            {/* Search Bar */}
            <View
              className="mx-5 mb-8 flex-row items-center bg-white dark:bg-slate-800 rounded-full px-5 py-2.5 gap-3 border border-slate-100 dark:border-slate-700"
              style={{
                shadowColor: "#94A3B8",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
                elevation: 3,
              }}
            >
              <Ionicons name="search" size={20} color="#64748B" />
              <TextInput
                className="flex-1 py-1.5 text-slate-800 dark:text-white text-sm font-medium"
                placeholder="Search properties, cities..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleSearch}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() =>
                  router.push("/(root)/(tabs)/search?openFilters=true")
                }
                className="w-9 h-9 bg-blue-600 rounded-full items-center justify-center shadow-sm"
              >
                <Ionicons name="options" size={16} color="white" />
              </TouchableOpacity>
            </View>

            {/* Featured Section */}
            <View className="mb-8">
              <View className="flex-row items-center justify-between px-5 mb-4">
                <Text className="text-slate-800 dark:text-white text-xl font-extrabold">
                  Featured
                </Text>
                <TouchableOpacity>
                  <Text className="text-blue-600 text-sm font-bold">See all</Text>
                </TouchableOpacity>
              </View>

              {loading ? (
                <ActivityIndicator
                  size="small"
                  color="#2563EB"
                  className="py-10"
                />
              ) : (
                <FlatList
                  data={featured}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => <FeaturedCard property={item} />}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
                />
              )}
            </View>

            {/* Recommended Header */}
            <View className="flex-row items-center justify-between px-5 mb-5">
              <Text className="text-slate-800 dark:text-white text-xl font-extrabold">
                Recommended
              </Text>
              <TouchableOpacity>
                <Text className="text-blue-600 text-sm font-bold">See all</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View className="px-5">
            <PropertyCard property={item} showSave />
          </View>
        )}
        ListEmptyComponent={
          !loading ? (
            <View className="items-center py-10">
              <Text className="text-slate-400 font-medium">No properties found</Text>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}