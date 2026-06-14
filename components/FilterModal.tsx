import { PropertyType, useFilterStore } from "@/store/filterStore";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  PanResponder,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SCREEN_HEIGHT = Dimensions.get("window").height;

const TYPES: { label: string; value: PropertyType; icon: string }[] = [
  { label: "All", value: null, icon: "apps-outline" },
  { label: "Apartment", value: "apartment", icon: "business-outline" },
  { label: "House", value: "house", icon: "home-outline" },
  { label: "Villa", value: "villa", icon: "sparkles-outline" },
  { label: "Studio", value: "studio", icon: "grid-outline" },
];

const BEDS = [
  { label: "Any", value: null },
  { label: "1", value: 1 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "4+", value: 4 },
];

const PRICE_PRESETS = [
  { label: "Under ₹50L", min: null, max: 5000000 },
  { label: "₹50L – ₹1Cr", min: 5000000, max: 10000000 },
  { label: "₹1Cr – ₹2Cr", min: 10000000, max: 20000000 },
  { label: "Above ₹2Cr", min: 20000000, max: null },
];

const chip = (active: boolean) =>
  `flex-row items-center px-4 py-2.5 rounded-full border ${active ? "bg-blue-600 border-blue-600" : "bg-white border-slate-100"
  }`;

const chipText = (active: boolean) =>
  `text-sm ${active ? "text-white font-bold" : "text-slate-600 font-medium"}`;

export default function FilterModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const {
    type,
    bedrooms,
    minPrice,
    maxPrice,
    setType,
    setBedrooms,
    setMinPrice,
    setMaxPrice,
    resetFilters,
  } = useFilterStore();

  const [localMin, setLocalMin] = useState(minPrice ? String(minPrice) : "");
  const [localMax, setLocalMax] = useState(maxPrice ? String(maxPrice) : "");

  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  // Sync local state only when the modal first opens
  useEffect(() => {
    if (visible) {
      setLocalMin(minPrice ? String(minPrice) : "");
      setLocalMax(maxPrice ? String(maxPrice) : "");
    }
  }, [visible]);

  // Animate slide-up only when visibility changes, not when prices change
  useEffect(() => {
    if (visible) {
      translateY.setValue(SCREEN_HEIGHT);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const activeCount = [type, bedrooms, minPrice, maxPrice].filter(
    (v) => v !== null
  ).length;

  const hasActiveFilters =
    type !== null ||
    bedrooms !== null ||
    minPrice !== null ||
    maxPrice !== null ||
    localMin !== "" ||
    localMax !== "";

  const closeModal = () => {
    Animated.timing(translateY, {
      toValue: SCREEN_HEIGHT,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  const handleApply = () => {
    setMinPrice(localMin ? Number(localMin) : null);
    setMaxPrice(localMax ? Number(localMax) : null);
    closeModal();
  };

  const handleReset = () => {
    setLocalMin("");
    setLocalMax("");
    resetFilters();
    closeModal();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return gestureState.dy > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 120 || gestureState.vy > 0.5) {
          closeModal();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const shadow = {
    shadowColor: "#94A3B8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={closeModal}
    >
      <View className="flex-1 justify-end">
        {/* Semi-transparent backdrop overlay */}
        <TouchableOpacity
          activeOpacity={1}
          onPress={closeModal}
          className="absolute inset-0 bg-black/40"
        />

        {/* Modal Sheet Content */}
        <Animated.View
          style={{
            transform: [{ translateY }],
            height: "85%",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            overflow: "hidden",
          }}
          className="bg-[#F8FAFC]"
        >
          {/* Gesture Drag Handle Area */}
          <View {...panResponder.panHandlers} className="bg-white items-center py-3">
            <View className="w-10 h-1.5 bg-slate-200 rounded-full" />
          </View>

          {/* Header */}
          <View className="flex-row items-center justify-between px-5 pb-4 bg-white border-b border-slate-100">
            <TouchableOpacity
              onPress={closeModal}
              className="w-8 h-8 rounded-full bg-slate-100 items-center justify-center"
            >
              <Ionicons name="close" size={18} color="#475569" />
            </TouchableOpacity>
            <Text className="text-lg font-extrabold text-slate-800">Filters</Text>
            <TouchableOpacity onPress={handleReset} disabled={!hasActiveFilters}>
              <Text
                className={
                  hasActiveFilters
                    ? "text-blue-600 font-bold text-sm"
                    : "text-slate-300 font-semibold text-sm"
                }
              >
                Reset
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Property Type */}
            <Text className="text-slate-800 text-base font-extrabold mb-3">
              Property Type
            </Text>
            <View className="flex-row flex-wrap gap-2 mb-8">
              {TYPES.map((item) => (
                <TouchableOpacity
                  key={String(item.value)}
                  onPress={() => setType(item.value)}
                  className={chip(type === item.value)}
                  style={shadow}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={16}
                    color={type === item.value ? "white" : "#64748B"}
                    style={{ marginRight: 6 }}
                  />
                  <Text className={chipText(type === item.value)}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Bedrooms */}
            <Text className="text-slate-800 text-base font-extrabold mb-3">
              Bedrooms
            </Text>
            <View className="flex-row gap-2 mb-8">
              {BEDS.map((item) => (
                <TouchableOpacity
                  key={String(item.value)}
                  onPress={() => setBedrooms(item.value)}
                  className={`flex-1 items-center py-3 rounded-full border ${bedrooms === item.value
                    ? "bg-blue-600 border-blue-600"
                    : "bg-white border-slate-100"
                    }`}
                  style={shadow}
                >
                  <Text
                    className={`text-sm ${bedrooms === item.value
                      ? "text-white font-bold"
                      : "text-slate-600 font-semibold"
                      }`}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Price Range */}
            <Text className="text-slate-800 text-base font-extrabold mb-3">
              Price Range (₹)
            </Text>
            <View className="flex-row gap-3 mb-4">
              {[
                {
                  label: "Min Price",
                  value: localMin,
                  onChange: setLocalMin,
                  placeholder: "0",
                },
                {
                  label: "Max Price",
                  value: localMax,
                  onChange: setLocalMax,
                  placeholder: "Any",
                },
              ].map(({ label, value, onChange, placeholder }) => (
                <View key={label} className="flex-1">
                  <Text className="text-xs text-slate-500 mb-1.5 font-medium">
                    {label}
                  </Text>
                  <View
                    className="flex-row items-center bg-white rounded-full px-4 border border-slate-100"
                    style={shadow}
                  >
                    <Text className="text-slate-400 text-sm font-semibold mr-1">
                      ₹
                    </Text>
                    <TextInput
                      className="flex-1 py-3 text-slate-800 text-sm font-semibold"
                      placeholder={placeholder}
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      value={value}
                      onChangeText={onChange}
                    />
                    {value ? (
                      <TouchableOpacity onPress={() => onChange("")}>
                        <Ionicons name="close-circle" size={16} color="#94A3B8" />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>

            {/* Price Presets */}
            <View className="flex-row flex-wrap gap-2">
              {PRICE_PRESETS.map((p) => {
                const active = minPrice === p.min && maxPrice === p.max;
                return (
                  <TouchableOpacity
                    key={p.label}
                    onPress={() => {
                      setLocalMin(p.min ? String(p.min) : "");
                      setLocalMax(p.max ? String(p.max) : "");
                      setMinPrice(p.min);
                      setMaxPrice(p.max);
                    }}
                    className={`px-4 py-2 rounded-full border ${active
                      ? "bg-blue-50 border-blue-200"
                      : "bg-white border-slate-100"
                      }`}
                    style={shadow}
                  >
                    <Text
                      className={`text-xs ${active
                        ? "text-blue-600 font-bold"
                        : "text-slate-500 font-semibold"
                        }`}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Apply Button */}
          <View className="px-5 pb-8 pt-4 bg-white border-t border-slate-100">
            <TouchableOpacity
              onPress={handleApply}
              className="bg-blue-600 rounded-full py-4 items-center"
              style={{
                shadowColor: "#2563EB",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.2,
                shadowRadius: 16,
                elevation: 4,
              }}
            >
              <Text className="text-white font-bold text-base">
                Apply Filters{activeCount > 0 ? ` (${activeCount})` : ""}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
