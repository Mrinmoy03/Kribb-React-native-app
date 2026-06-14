import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface FilterChipProps {
  label: string;
  onRemove: () => void;
  icon?: React.ComponentProps<typeof Ionicons>["name"];
}

export default function FilterChip({ label, onRemove, icon }: FilterChipProps) {
  return (
    <View className="flex-row items-center bg-blue-50 border border-blue-200 rounded-full px-3 py-1 gap-1">
      {icon && <Ionicons name={icon} size={11} color="#2563EB" />}
      <Text className="text-blue-600 text-xs font-semibold capitalize">
        {label}
      </Text>
      <TouchableOpacity onPress={onRemove} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Ionicons name="close" size={12} color="#2563EB" />
      </TouchableOpacity>
    </View>
  );
}
