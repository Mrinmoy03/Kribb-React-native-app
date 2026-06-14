import { useAuth, useSignUp } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignUpScreen() {
    const { signUp, errors, fetchStatus } = useSignUp();
    const { isSignedIn } = useAuth();
    const router = useRouter();

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [code, setCode] = useState("");

    const onSignUpPress = async () => {
        const { error } = await signUp.password({
            emailAddress: email,
            password,
            firstName,
            lastName,
        });
        if (error) {
            return;
        }
        if (!error) await signUp.verifications.sendEmailCode();
    };

    const onVerifyPress = async () => {
        await signUp.verifications.verifyEmailCode({ code });

        if (signUp.status === "complete") {
            await signUp.finalize({
                navigate: ({ session, decorateUrl }) => {
                    if (session?.currentTask) {
                        console.log(session?.currentTask);
                        return;
                    }
                    const url = decorateUrl("/");
                    router.replace(url as any);
                },
            });
        }
    };

    const isLoading = fetchStatus === "fetching";

    if (signUp.status === "complete" || isSignedIn) {
        return null;
    }

    // ─── OTP Verification Screen ───────────────────────────────────────────────
    if (
        signUp.status === "missing_requirements" &&
        signUp.unverifiedFields.includes("email_address") &&
        signUp.missingFields.length === 0
    ) {
        return (
            <SafeAreaView className="flex-1 bg-white">
                <KeyboardAvoidingView
                    behavior="padding"
                    className="flex-1"
                >
                    <ScrollView
                        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
                        className="px-8"
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View className="items-center py-10">
                            {/* Logo */}
                            <Image
                                source={require("../../assets/images/kribb.png")}
                                className="w-32 h-14 mb-6"
                                resizeMode="contain"
                            />

                            {/* Icon */}
                            <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-6">
                                <Text className="text-4xl">✉️</Text>
                            </View>

                            <Text className="text-2xl font-extrabold text-slate-900 mb-3 tracking-tight">
                                Check your email
                            </Text>
                            <Text className="text-sm text-slate-500 text-center mb-8 leading-6">
                                We sent a 6-digit code to{"\n"}
                                <Text className="text-blue-600 font-semibold">{email}</Text>
                            </Text>

                            {/* OTP Input */}
                            <TextInput
                                className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-5 text-3xl font-bold text-slate-900 text-center mb-2 tracking-widest ${errors.fields.code ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                placeholder="· · · · · ·"
                                placeholderTextColor="#CBD5E1"
                                keyboardType="number-pad"
                                maxLength={6}
                                value={code}
                                onChangeText={setCode}
                            />
                            {errors.fields.code && (
                                <Text className="text-red-500 text-xs mb-4 self-start ml-1">
                                    {errors.fields.code.message}
                                </Text>
                            )}

                            {/* Verify Button */}
                            <TouchableOpacity
                                onPress={onVerifyPress}
                                disabled={isLoading}
                                className={`w-full bg-blue-600 rounded-2xl py-4 items-center mt-2 mb-6 ${isLoading ? "opacity-60" : ""}`}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text className="text-white text-base font-bold tracking-wide">
                                        Verify Email
                                    </Text>
                                )}
                            </TouchableOpacity>

                            {/* Footer links */}
                            <View className="flex-row items-center gap-2">
                                <TouchableOpacity
                                    onPress={() => signUp.verifications.sendEmailCode()}
                                    className="py-1 px-2"
                                >
                                    <Text className="text-blue-600 text-sm font-semibold">
                                        Resend code
                                    </Text>
                                </TouchableOpacity>
                                <Text className="text-slate-300 text-lg">·</Text>
                                <TouchableOpacity
                                    onPress={() => signUp.reset()}
                                    className="py-1 px-2"
                                >
                                    <Text className="text-blue-600 text-sm font-semibold">
                                        Start over
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        );
    }

    // ─── Sign Up Form ─────────────────────────────────────────────────────────
    return (
        <SafeAreaView className="flex-1 bg-white">
            <KeyboardAvoidingView
                behavior="padding"
                className="flex-1"
            >
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
                    className="px-6"
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View className="py-10">
                        {/* Header */}
                        <Image
                            source={require("../../assets/images/kribb.png")}
                            className="w-32 h-14 mb-8"
                            resizeMode="contain"
                        />
                        <Text className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
                            Create account
                        </Text>
                        <Text className="text-sm text-slate-500 mb-8">
                            Find your dream home today
                        </Text>

                        {/* Global Error Banner */}
                        {(errors as any).message && (
                            <View className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex-row items-center">
                                <View className="w-5 h-5 rounded-full bg-red-100 items-center justify-center mr-3">
                                    <Text className="text-red-600 text-xs font-bold">!</Text>
                                </View>
                                <Text className="text-red-600 text-xs font-medium flex-1">
                                    {(errors as any).message}
                                </Text>
                            </View>
                        )}

                        {/* Name Row */}
                        <View className="flex-row gap-3">
                            <View className="flex-1">
                                <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1">
                                    First name
                                </Text>
                                <TextInput
                                    className="bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-4"
                                    placeholder="John"
                                    placeholderTextColor="#CBD5E1"
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    autoCapitalize="words"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1">
                                    Last name
                                </Text>
                                <TextInput
                                    className="bg-slate-50 border-2 border-slate-200 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-4"
                                    placeholder="Doe"
                                    placeholderTextColor="#CBD5E1"
                                    value={lastName}
                                    onChangeText={setLastName}
                                    autoCapitalize="words"
                                />
                            </View>
                        </View>

                        {/* Email */}
                        <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1">
                            Email address
                        </Text>
                        <TextInput
                            className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-1 ${errors.fields.emailAddress
                                ? "border-red-400 bg-red-50"
                                : "border-slate-200"
                                }`}
                            placeholder="email@example.com"
                            placeholderTextColor="#CBD5E1"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        {errors.fields.emailAddress && (
                            <Text className="text-red-500 text-xs mb-3 ml-1">
                                {errors.fields.emailAddress.message}
                            </Text>
                        )}

                        {/* Password */}
                        <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1 mt-3">
                            Password
                        </Text>
                        <View className="relative">
                            <TextInput
                                className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-1 ${errors.fields.password ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                placeholder="Minimum 8 characters"
                                placeholderTextColor="#CBD5E1"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-[14px]"
                            >
                                <Ionicons
                                    name={showPassword ? "eye-off" : "eye"}
                                    size={22}
                                    color="#94A3B8"
                                />
                            </TouchableOpacity>
                        </View>
                        {errors.fields.password && (
                            <Text className="text-red-500 text-xs mb-3 ml-1">
                                {errors.fields.password.message}
                            </Text>
                        )}

                        {/* Submit Button */}
                        <TouchableOpacity
                            onPress={onSignUpPress}
                            disabled={isLoading}
                            className={`w-full bg-blue-600 rounded-2xl py-5 items-center mt-6 mb-6 ${isLoading ? "opacity-60" : ""}`}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text className="text-white text-base font-bold tracking-wide">
                                    Create Account
                                </Text>
                            )}
                        </TouchableOpacity>

                        {/* Sign In Link */}
                        <View className="flex-row justify-center items-center">
                            <Text className="text-slate-500 text-sm">
                                Already have an account?{" "}
                            </Text>
                            <Link href="/sign-in">
                                <Text className="text-blue-600 text-sm font-semibold">
                                    Sign In
                                </Text>
                            </Link>
                        </View>

                        <View nativeID="clerk-captcha" />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
