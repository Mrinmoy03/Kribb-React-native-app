import { useSignIn } from "@clerk/expo";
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

export default function SignInScreen() {
    const { signIn, errors, fetchStatus } = useSignIn();
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [code, setCode] = useState("");

    const onSignInPress = async () => {
        const { error } = await signIn.password({
            emailAddress: email,
            password,
        });
        if (error) {
            return;
        }

        if (signIn.status === "complete") {
            await signIn.finalize({
                navigate: ({ session, decorateUrl }) => {
                    if (session?.currentTask) {
                        console.log(session?.currentTask);
                        return;
                    }
                    const url = decorateUrl("/");
                    router.replace(url as any);
                },
            });
        } else if (signIn.status === "needs_second_factor") {
            await signIn.mfa.sendPhoneCode();
        } else if (signIn.status === "needs_client_trust") {
            const emailCodeFactor = signIn.supportedSecondFactors.find(
                (factor) => factor.strategy === "email_code"
            );
            if (emailCodeFactor) {
                await signIn.mfa.sendEmailCode();
            }
        }
    };

    const onVerifyPress = async () => {
        await signIn.mfa.verifyEmailCode({ code });

        if (signIn.status === "complete") {
            await signIn.finalize({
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

    // MFA / Client Trust Verification Screen
    if (signIn.status === "needs_client_trust") {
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
                            <Image
                                source={require("../../assets/images/kribb.png")}
                                className="w-32 h-14 mb-6"
                                resizeMode="contain"
                            />

                            <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-6">
                                <Text className="text-4xl">✉️</Text>
                            </View>

                            <Text className="text-2xl font-extrabold text-slate-900 mb-2 tracking-tight">
                                Verify your account
                            </Text>
                            <Text className="text-sm text-slate-500 text-center mb-8">
                                Enter the verification code we sent to your email
                            </Text>

                            <TextInput
                                className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-5 text-3xl font-bold text-slate-900 text-center mb-2 tracking-widest ${errors.fields.code ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                placeholder="· · · · · ·"
                                placeholderTextColor="#CBD5E1"
                                keyboardType="number-pad"
                                value={code}
                                onChangeText={setCode}
                            />
                            {errors.fields.code && (
                                <Text className="text-red-500 text-xs mb-4 self-start ml-1">
                                    {errors.fields.code.message}
                                </Text>
                            )}

                            <TouchableOpacity
                                onPress={onVerifyPress}
                                disabled={isLoading}
                                className={`w-full bg-blue-600 rounded-2xl py-4 items-center mt-2 mb-6 ${isLoading ? "opacity-60" : ""}`}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="white" />
                                ) : (
                                    <Text className="text-white font-bold text-base">Verify</Text>
                                )}
                            </TouchableOpacity>

                            <View className="flex-row items-center gap-2">
                                <TouchableOpacity
                                    onPress={() => signIn.mfa.sendEmailCode()}
                                    className="py-1 px-2"
                                >
                                    <Text className="text-blue-600 text-sm font-semibold">Resend code</Text>
                                </TouchableOpacity>
                                <Text className="text-slate-300 text-lg">·</Text>
                                <TouchableOpacity onPress={() => signIn.reset()} className="py-1 px-2">
                                    <Text className="text-blue-600 text-sm font-semibold">Start over</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        );
    }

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
                        <Image
                            source={require("../../assets/images/kribb.png")}
                            className="w-32 h-14 mb-8"
                            resizeMode="contain"
                        />
                        <Text className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
                            Welcome back
                        </Text>
                        <Text className="text-sm text-slate-500 mb-8">Sign in to your account</Text>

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

                        <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1">
                            Email address
                        </Text>
                        <TextInput
                            className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-1 ${errors.fields.identifier ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                            placeholder="email@example.com"
                            placeholderTextColor="#CBD5E1"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        {errors.fields.identifier && (
                            <Text className="text-red-500 text-xs mb-3 ml-1">
                                {errors.fields.identifier.message}
                            </Text>
                        )}

                        <Text className="text-xs font-semibold text-slate-700 mb-2 ml-1 mt-3">
                            Password
                        </Text>
                        <View className="relative">
                            <TextInput
                                className={`w-full bg-slate-50 border-2 rounded-2xl px-4 py-4 text-sm text-slate-900 mb-1 ${errors.fields.password ? "border-red-400 bg-red-50" : "border-slate-200"}`}
                                placeholder="Enter your password"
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

                        <TouchableOpacity
                            onPress={onSignInPress}
                            disabled={isLoading}
                            className={`w-full bg-blue-600 rounded-2xl py-5 items-center mt-6 mb-6 ${isLoading ? "opacity-60" : ""}`}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <Text className="text-white font-bold text-base">Sign In</Text>
                            )}
                        </TouchableOpacity>

                        <View className="flex-row justify-center items-center">
                            <Text className="text-slate-500 text-sm">Don't have an account? </Text>
                            <Link href="/sign-up">
                                <Text className="text-blue-600 text-sm font-semibold">Sign Up</Text>
                            </Link>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
