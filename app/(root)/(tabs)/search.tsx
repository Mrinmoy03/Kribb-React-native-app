import FilterChip from "@/components/FilterChip";
import FilterModal from "@/components/FilterModal";
import PropertyCard from "@/components/PropertyCard";
import { supabase } from "@/lib/supabase";
import { formatPrice } from "@/lib/utils";
import { useFilterStore } from "@/store/filterStore";
import { Property } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SearchScreen() {
    const [results, setResults] = useState<Property[]>([]);
    const [loading, setLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const { openFilters } = useLocalSearchParams<{ openFilters?: string }>();

    useEffect(() => {
        if (openFilters === "true") {
            setShowFilters(true);
            router.setParams({ openFilters: undefined });
        }
    }, [openFilters]);

    const {
        search,
        type,
        bedrooms,
        minPrice,
        maxPrice,
        setSearch,
        setType,
        setBedrooms,
        setMinPrice,
        setMaxPrice,
    } = useFilterStore();

    const activeFilterCount = [
        type !== null,
        bedrooms !== null,
        minPrice !== null,
        maxPrice !== null,
    ].filter(Boolean).length;

    useEffect(() => {
        fetchResults();
    }, [search, type, bedrooms, minPrice, maxPrice]);

    const fetchResults = async () => {
        setLoading(true);

        let query = supabase.from("properties").select("*");

        if (search) {
            query = query.or(`title.ilike.%${search}%,city.ilike.%${search}%`);
        }

        if (type) {
            query = query.eq("type", type);
        }

        if (bedrooms) {
            query = query.eq("bedrooms", bedrooms);
        }

        if (minPrice) {
            query = query.gte("price", minPrice);
        }

        if (maxPrice) {
            query = query.lte("price", maxPrice);
        }

        const { data } = await query.order("created_at", { ascending: false });

        setResults(data ?? []);
        setLoading(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-[#F8FAFC] dark:bg-slate-900">
            {/* Header */}
            <View className="px-5 pt-4 pb-3">
                <Text className="text-2xl font-extrabold text-slate-800 dark:text-white mb-4">
                    Find Property
                </Text>

                {/* Search Bar */}
                <View
                    className="flex-row items-center bg-white dark:bg-slate-800 rounded-full px-5 py-2.5 gap-3 border border-slate-100 dark:border-slate-700"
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
                        value={search}
                        onChangeText={setSearch}
                        autoCapitalize="none"
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")} className="mr-1">
                            <Ionicons name="close-circle" size={18} color="#64748B" />
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        onPress={() => setShowFilters(true)}
                        className="w-9 h-9 bg-blue-600 rounded-full items-center justify-center shadow-sm"
                    >
                        <Ionicons name="options" size={16} color="white" />
                        {activeFilterCount > 0 && (
                            <View className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full items-center justify-center">
                                <Text className="text-white text-[9px] font-bold">
                                    {activeFilterCount}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Active Filter Chips */}
                {activeFilterCount > 0 && (
                    <View className="flex-row flex-wrap gap-2 mt-3">
                        {type && (
                            <FilterChip
                                label={type}
                                onRemove={() => setType(null)}
                            />
                        )}
                        {bedrooms !== null && (
                            <FilterChip
                                label={
                                    bedrooms === 4
                                        ? "4+ beds"
                                        : `${bedrooms} bed${bedrooms > 1 ? "s" : ""}`
                                }
                                icon="bed-outline"
                                onRemove={() => setBedrooms(null)}
                            />
                        )}
                        {(minPrice !== null || maxPrice !== null) && (
                            <FilterChip
                                label={
                                    minPrice && maxPrice
                                        ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`
                                        : minPrice
                                            ? `From ${formatPrice(minPrice)}`
                                            : `Up to ${formatPrice(maxPrice!)}`
                                }
                                onRemove={() => {
                                    setMinPrice(null);
                                    setMaxPrice(null);
                                }}
                            />
                        )}
                    </View>
                )}
            </View>

            {/* Results */}
            <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => <PropertyCard property={item} />}
                ListHeaderComponent={
                    <Text className="text-sm text-gray-400 mb-4">
                        {loading ? "Searching..." : `${results.length} properties found`}
                    </Text>
                }
                ListEmptyComponent={
                    !loading ? (
                        <View className="items-center py-20">
                            <Ionicons name="search-outline" size={48} color="#D1D5DB" />
                            <Text className="text-gray-400 mt-4 text-base">
                                No properties found
                            </Text>
                            <Text className="text-gray-300 text-sm mt-1">
                                Try a different search or adjust filters
                            </Text>
                        </View>
                    ) : (
                        <ActivityIndicator size="large" color="#2563EB" className="py-20" />
                    )
                }
            />

            {/* Filter Modal */}
            <FilterModal
                visible={showFilters}
                onClose={() => setShowFilters(false)}
            />
        </SafeAreaView>
    );
}
