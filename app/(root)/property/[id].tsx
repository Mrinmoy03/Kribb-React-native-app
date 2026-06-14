import { useSavedProperty } from "@/hooks/useSavedProperty";
import { useSupabase } from "@/hooks/useSupabase";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/utils";
import { useUserStore } from "@/store/userStore";
import { Property } from "@/types";
import { useAuth } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ImageViewing from "react-native-image-viewing";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const { width } = Dimensions.get("window");
const ADMIN_PHONE = "919999999999"; // replace with your WhatsApp number

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { userId } = useAuth();
  const router = useRouter();
  const isAdmin = useUserStore((state) => state.isAdmin);

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);

  const { isSaved, saveLoading, toggleSave } = useSavedProperty(id ?? "");
  const authSupabase = useSupabase();

  useEffect(() => {
    fetchProperty();
  }, [id]);

  const fetchProperty = async () => {
    const { data } = await supabase
      .from("properties")
      .select("*")
      .eq("id", id)
      .single();
    setProperty(data);
    setLoading(false);
  };

  const handleDelete = () => {
    Alert.alert("Delete Property", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await authSupabase.from("properties").delete().eq("id", id);
          router.replace("/(root)/(tabs)");
        },
      },
    ]);
  };

  const handleMarkSold = () => {
    Alert.alert("Mark as Sold", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Mark Sold",
        onPress: async () => {
          await authSupabase
            .from("properties")
            .update({ is_sold: true })
            .eq("id", id);
          setProperty((prev) => (prev ? { ...prev, is_sold: true } : prev));
        },
      },
    ]);
  };

  const handleContact = () => {
    const message = `Hi! I'm interested in the property: ${property?.title}`;
    const url = `https://wa.me/${ADMIN_PHONE}?text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F8FAFC]">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!property) {
    return (
      <View className="flex-1 items-center justify-center bg-[#F8FAFC]">
        <Ionicons name="home-outline" size={52} color="#CBD5E1" />
        <Text className="text-slate-400 mt-3 font-medium text-sm">Property not found</Text>
      </View>
    );
  }

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${property.longitude - 0.003
    }%2C${property.latitude - 0.003}%2C${property.longitude + 0.003}%2C${property.latitude + 0.003
    }&layer=mapnik&marker=${property.latitude}%2C${property.longitude}`;

  const isLongDesc = (property.description?.length ?? 0) > 150;
  const displayDesc =
    expanded || !isLongDesc
      ? property.description
      : property.description?.slice(0, 150) + "...";

  return (
    <View className="flex-1 bg-[#F8FAFC]">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

        {/* ── Image Carousel ── */}
        <View>
          <FlatList
            data={property.images}
            keyExtractor={(_, i) => i.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity activeOpacity={0.92} onPress={() => setImageViewerVisible(true)}>
                <Image
                  source={{ uri: item }}
                  style={{ width, height: 300, opacity: property.is_sold ? 0.45 : 1 }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
          />

          {/* Sold banner */}
          {property.is_sold && (
            <View className="absolute top-0 left-0 right-0 bottom-0 items-center justify-center pointer-events-none">
              <View className="bg-red-600 px-8 py-2 rounded-full">
                <Text className="text-white font-extrabold text-base tracking-widest">SOLD</Text>
              </View>
            </View>
          )}

          {/* Image counter */}
          <View className="absolute bottom-4 right-4 bg-black/50 px-3 py-1 rounded-full">
            <Text className="text-white text-xs font-semibold">
              {activeIndex + 1} / {property.images.length}
            </Text>
          </View>

          {/* Dot indicators */}
          {property.images.length > 1 && (
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-1.5">
              {property.images.map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === activeIndex ? 18 : 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: i === activeIndex ? "#fff" : "rgba(255,255,255,0.4)",
                  }}
                />
              ))}
            </View>
          )}

          {/* Back + Save */}
          <SafeAreaView className="absolute top-0 left-0 right-0">
            <View className="flex-row items-center justify-between px-4 pt-2">
              <TouchableOpacity
                onPress={() => router.back()}
                className="w-10 h-10 bg-white rounded-full items-center justify-center"
                style={{ shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 }}
              >
                <Ionicons name="arrow-back" size={20} color="#1E293B" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={toggleSave}
                disabled={saveLoading}
                className="w-10 h-10 bg-white rounded-full items-center justify-center"
                style={{ shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 }}
              >
                <Ionicons
                  name={isSaved ? "heart" : "heart-outline"}
                  size={20}
                  color={isSaved ? "#EF4444" : "#1E293B"}
                />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>

        {/* ── Main Info ── */}
        <View className="bg-white px-5 pt-5 pb-6 mb-3">
          {/* Badges */}
          <View className="flex-row flex-wrap gap-2 mb-4">
            <View className="bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
              <Text className="text-blue-600 text-xs font-bold capitalize">{property.type}</Text>
            </View>
            {property.is_featured && (
              <View className="bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">
                <Text className="text-amber-600 text-xs font-bold">⭐ Featured</Text>
              </View>
            )}
            {property.is_sold && (
              <View className="bg-red-50 border border-red-100 px-3 py-1 rounded-full">
                <Text className="text-red-500 text-xs font-bold">Sold</Text>
              </View>
            )}
          </View>

          {/* Title + Price row */}
          <View className="flex-row items-start justify-between gap-3 mb-3">
            <View className="flex-1">
              <Text className="text-slate-800 text-xl font-extrabold leading-snug mb-1.5">
                {property.title}
              </Text>
              <View className="flex-row items-center gap-1">
                <Ionicons name="location-outline" size={13} color="#94A3B8" />
                <Text className="text-slate-400 text-xs flex-1" numberOfLines={1}>
                  {property.address}, {property.city}
                </Text>
              </View>
            </View>
            <View className="items-end">
              <Text className="text-blue-600 text-3xl font-extrabold leading-tight">
                {formatPrice(property.price)}
              </Text>
              <Text className="text-slate-400 text-xs mt-0.5">Listed price</Text>
            </View>
          </View>

          {/* Specs Row */}
          <View className="flex-row bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden mb-2">
            <SpecItem icon="bed-outline" label="Beds" value={`${property.bedrooms}`} />
            <View className="w-px bg-slate-100 my-3" />
            <SpecItem icon="water-outline" label="Baths" value={`${property.bathrooms}`} />
            <View className="w-px bg-slate-100 my-3" />
            <SpecItem icon="expand-outline" label="Area" value={`${property.area_sqft} ft²`} />
            <View className="w-px bg-slate-100 my-3" />
            <SpecItem icon="home-outline" label="Type" value={property.type} />
          </View>
        </View>

        {/* ── Description ── */}
        <View className="bg-white px-5 pt-5 pb-6 mb-3">
          <SectionTitle>Description</SectionTitle>
          <Text className="text-slate-500 text-sm leading-7">{displayDesc}</Text>
          {isLongDesc && (
            <TouchableOpacity onPress={() => setExpanded(!expanded)} className="mt-2">
              <Text className="text-blue-600 text-sm font-semibold">
                {expanded ? "Show less ↑" : "Read more ↓"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Location ── */}
        <View className="bg-white px-5 pt-5 pb-6 mb-3">
          <SectionTitle>Location</SectionTitle>
          <View className="flex-row items-center gap-2 mb-4">
            <Ionicons name="location-outline" size={16} color="#64748B" />
            <Text className="text-slate-500 text-sm flex-1">
              {property.address}, {property.city}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              router.push({
                pathname: "/(root)/property/map",
                params: {
                  latitude: property.latitude,
                  longitude: property.longitude,
                  title: property.title,
                  address: `${property.address}, ${property.city}`,
                },
              })
            }
            activeOpacity={0.9}
            className="rounded-2xl overflow-hidden"
            style={{ height: 180 }}
          >
            <WebView
              source={{ uri: mapUrl }}
              style={{ flex: 1 }}
              scrollEnabled={false}
              pointerEvents="none"
            />
            <View className="absolute bottom-3 right-3 bg-white/90 px-3 py-1 rounded-full flex-row items-center gap-1">
              <Ionicons name="expand-outline" size={12} color="#475569" />
              <Text className="text-slate-600 text-xs font-medium">Tap to expand</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Contact ── */}
        <View className="bg-white px-5 pt-5 pb-6 mb-3">
          <TouchableOpacity
            onPress={handleContact}
            className="flex-row items-center justify-center gap-2.5 bg-blue-600 py-4 rounded-2xl"
            style={{
              shadowColor: "#2563EB",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.25,
              shadowRadius: 12,
              elevation: 5,
            }}
          >
            <Ionicons name="logo-whatsapp" size={22} color="white" />
            <Text className="text-white font-extrabold text-base">Contact Agent on WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* ── Admin Actions ── */}
        {isAdmin && (
          <View className="bg-white px-5 pt-5 pb-6">
            <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">
              Admin Actions
            </Text>
            <View className="flex-row gap-3">
              {!property.is_sold && (
                <TouchableOpacity
                  onPress={handleMarkSold}
                  className="flex-1 flex-row items-center justify-center gap-2 bg-amber-50 py-4 rounded-2xl border border-amber-200"
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color="#D97706" />
                  <Text className="text-amber-600 font-bold">Mark Sold</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={handleDelete}
                className="flex-1 flex-row items-center justify-center gap-2 bg-red-50 py-4 rounded-2xl border border-red-100"
              >
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
                <Text className="text-red-500 font-bold">Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Image Viewer */}
      <ImageViewing
        images={property.images.map((uri) => ({ uri }))}
        imageIndex={activeIndex}
        visible={imageViewerVisible}
        onRequestClose={() => setImageViewerVisible(false)}
      />
    </View>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text className="text-slate-800 text-base font-extrabold mb-3">{children}</Text>
  );
}

function SpecItem({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-1 items-center py-4 gap-1">
      <Ionicons name={icon} size={20} color="#2563EB" />
      <Text className="text-slate-800 font-extrabold text-sm mt-0.5">{value}</Text>
      <Text className="text-slate-400 text-xs">{label}</Text>
    </View>
  );
}
