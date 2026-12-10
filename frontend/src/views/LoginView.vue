<script setup>
import { ref } from 'vue';
import { apiRequest, setToken } from "../services/api";

// Reactive credentials state
const credentials = ref({
    email: '',
    password: ''
});

// Handle login submission
const login = async () => {
    try {
        const data = await apiRequest('/api/login', 'POST', credentials.value);
        setToken(data.token);
    } catch (error) {
        alert(error);
    }
};
</script>

<template>
    <main>
        <form @submit.prevent="login">
            <div class="mb-3">
                <label for="exampleInputEmail1" class="form-label">Email address</label>
                <input v-model="credentials.email" type="email" class="form-control" id="exampleInputEmail1" aria-describedby="emailHelp">
                <div id="emailHelp" class="form-text">We'll never share your email with anyone else.</div>
            </div>
            <div class="mb-3">
                <label for="exampleInputPassword1" class="form-label">Password</label>
                <input v-model="credentials.password" type="password" class="form-control" id="exampleInputPassword1">
            </div>
            <div class="mb-3 form-check">
                <input type="checkbox" class="form-check-input" id="exampleCheck1">
                <label class="form-check-label" for="exampleCheck1">Check me out</label>
            </div>
            <button type="submit" class="btn btn-primary">Submit</button>
        </form>
    </main>
</template>
