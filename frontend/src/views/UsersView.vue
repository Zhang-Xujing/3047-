<script setup>
import { onMounted, ref } from "vue";
import { apiRequest, decodeToken, setToken } from "../services/api";

const users = ref([]);
const name = ref("");

const loadAsyncData = async () => {
    try {
        const json = await apiRequest("/api/users");
        users.value = json;
        const decoded = decodeToken();
        name.value = `${decoded.first_name} ${decoded.last_name}`;
    } catch (error) {
        console.log(error);
    }
};

onMounted(() => {
    loadAsyncData();
});

const logout = async function () {
    try {
        await apiRequest("/api/logout", "POST");
        setToken(""); // Clear the active in-memory token
        alert("Logged out successfully.");
        location.reload(); // Reload to reset application state
    } catch (error) {
        alert("An error occurred during logout. Please try again.");
    }
};
</script>

<template>
    <h2>Welcome, {{ name }}</h2>
    <button type="button" class="btn btn-primary my-4" @click="logout">Log Out</button>
    <div v-for="user in users" :key="user._id">
        {{ user }}
    </div>
</template>
