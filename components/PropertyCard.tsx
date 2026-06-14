import { useSavedProperty } from "@/hooks/useSavedProperty";
import { formatPrice } from "@/lib/utils";
import { Property } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function PropertyCard({
  property,
  onUnsave,
  showSave = false,
}: {
  property: Property;
  onUnsave?: () => void;
  showSave?: boolean;
}) {
  const router = useRouter();
  const { isSaved, saveLoading, toggleSave } = useSavedProperty(
    property.id,
    onUnsave
  );

  return (
    <TouchableOpacity
      onPress={() => router.push(`/(root)/property/${property.id}`)}
      className="flex-row bg-white dark:bg-slate-800 rounded-3xl p-3 mb-5"
      style={{
        shadowColor: "#64748B",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
        opacity: property.is_sold ? 0.6 : 1,
      }}
    >
      {/* Image */}
      <Image
        source={{ uri: property.images[0] }}
        className="w-28 h-28 rounded-2xl"
        resizeMode="cover"
      />

      {/* Info */}
      <View className="flex-1 ml-4 justify-between py-1">
        <View>
          <Text
            className="text-base font-bold text-slate-800 dark:text-white mb-1"
            numberOfLines={1}
          >
            {property.title}
          </Text>
          <View className="flex-row items-center gap-1">
            <Ionicons name="location-outline" size={12} color="#94A3B8" />
            <Text className="text-xs font-medium text-slate-500 dark:text-slate-400" numberOfLines={1}>
              {property.city}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between mt-2">
          <Text className="text-blue-600 dark:text-blue-400 font-extrabold text-base">
            {formatPrice(property.price)}
          </Text>
          {property.is_sold && (
            <View className="bg-red-50 dark:bg-red-900/30 px-2.5 py-1 rounded-full">
              <Text className="text-red-500 text-[10px] font-bold tracking-wider uppercase">Sold</Text>
            </View>
          )}
          <View className="flex-row gap-3">
            <View className="flex-row items-center gap-1">
              <Ionicons name="bed-outline" size={12} color="#64748B" />
              <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {property.bedrooms} bd
              </Text>
            </View>
            <View className="flex-row items-center gap-1">
              <Ionicons name="expand-outline" size={12} color="#64748B" />
              <Text className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {property.area_sqft} ft²
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Save Button */}
      {showSave && (
        <TouchableOpacity
          onPress={toggleSave}
          disabled={saveLoading}
          className="w-10 items-center justify-start pt-1"
        >
          <Ionicons
            name={isSaved ? "heart" : "heart-outline"}
            size={20}
            color={isSaved ? "#EF4444" : "#94A3B8"}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}
