import { formatPrice } from "@/lib/utils";
import { Property } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Image, Text, TouchableOpacity, View } from "react-native";

export default function FeaturedCard({ property }: { property: Property }) {
  const router = useRouter();

  return (
    <TouchableOpacity
      onPress={() => router.push(`/(root)/property/${property.id}`)}
      className="w-64 h-80 mr-5 rounded-3xl overflow-hidden"
      style={{
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 6,
        opacity: property.is_sold ? 0.7 : 1,
      }}
    >
      <Image
        source={{ uri: property.images[0] }}
        className="absolute w-full h-full"
        resizeMode="cover"
      />

      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)"]}
        className="absolute w-full h-1/2 bottom-0"
      />

      <View className="flex-1 justify-between p-4">
        <View className="flex-row justify-between items-start">
          <View className="bg-white/90 px-3 py-1.5 rounded-full">
            <Text className="text-xs font-bold text-blue-600 capitalize">
              {property.type}
            </Text>
          </View>
          {property.is_sold && (
            <View className="bg-red-500/90 px-3 py-1.5 rounded-full">
              <Text className="text-xs font-bold text-white">Sold</Text>
            </View>
          )}
        </View>

        <View>
          <Text
            className="text-xl font-extrabold text-white mb-1 drop-shadow-md"
            numberOfLines={1}
          >
            {property.title}
          </Text>

          <View className="flex-row items-center gap-1.5 mb-3">
            <Ionicons name="location" size={14} color="#D1D5DB" />
            <Text className="text-sm font-medium text-gray-200" numberOfLines={1}>
              {property.address}, {property.city}
            </Text>
          </View>

          <View className="flex-row items-center justify-between">
            <Text className="text-white font-bold text-lg">
              {formatPrice(property.price)}
            </Text>
            <View className="flex-row items-center gap-3">
              <View className="flex-row items-center gap-1">
                <Ionicons name="bed" size={14} color="white" />
                <Text className="text-xs font-bold text-white">{property.bedrooms}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Ionicons name="water" size={14} color="white" />
                <Text className="text-xs font-bold text-white">
                  {property.bathrooms}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
