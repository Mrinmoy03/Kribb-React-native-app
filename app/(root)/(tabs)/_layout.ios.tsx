import { useUserStore } from '@/store/userStore';
import { Icon, NativeTabs } from 'expo-router/unstable-native-tabs';

export default function IOSTabs() {
    const isAdmin = useUserStore((state) => state.isAdmin);

    return (
        <NativeTabs>
            <NativeTabs.Trigger name="home" options={{ title: 'Home' }}>
                <Icon sf="house.fill" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="search" options={{ title: 'Search' }}>
                <Icon sf="magnifyingglass" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="add-property" options={{ title: 'Add Property' }} hidden={!isAdmin}>
                <Icon sf="plus.circle.fill" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="saved" options={{ title: 'Saved' }}>
                <Icon sf="heart.fill" />
            </NativeTabs.Trigger>
            <NativeTabs.Trigger name="profile" options={{ title: 'Profile' }}>
                <Icon sf="person.fill" />
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}
