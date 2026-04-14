<script setup>
import { ref } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
// import { loginModuleRecord } from '@/constants/app';
import { useAuthStore } from '@/store/modules/auth';
// import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';

defineOptions({
  name: 'PwdLogin'
});

const authStore = useAuthStore();
// const { toggleLoginModule } = useRouterPush();

const activeTab = ref('loginPassword')

const initialValue = {
  username: '',
  password: ''
};

const form = ref(initialValue);

const rules = {
  username: { required },
  password: { required }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const handleSubmit = async () => {
  if (await validate()) {
    try {
      await authStore.login(form.value);

      // window.location.reload()
    } catch (error) {
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    }
  }
};
</script>

<template>
  <NForm ref="formRef" :model="model" :rules="rules" size="large" :show-label="false" @keyup.enter="handleSubmit">

    <n-tabs class="mb-2" v-model:value="activeTab" type="segment" animated>
      <n-tab name="loginPassword">
        {{ $t('loginPassword') }}
      </n-tab>
      <n-tab name="loginEsp">
        {{ $t('loginEsp') }}
      </n-tab>
    </n-tabs>

    <template v-if="activeTab === 'loginPassword'">
      <div class="flex flex-col space-y-2">
        <CInput size="large" v-model:value="form.username" :label="$t('username')" :schema="v$.username" />

        <CInput size="large" v-model:value="form.password" :label="$t('password')" :schema="v$.password" type="password"
          show-password-on="click" />

        <div class="flex-y-center justify-between">
          <NCheckbox>{{ $t('rememberMe') }}</NCheckbox>
          <!--
 <NButton quaternary @click="toggleLoginModule('reset-pwd')">
          {{ $t('forgetPassword') }}
        </NButton>
-->
        </div>
        <NButton type="primary" size="large" block :loading="authStore.loginLoading" @click="handleSubmit">
          {{ $t('confirm') }}
        </NButton>

        <!--
 <div class="flex-y-center justify-between gap-12px">
        <NButton class="flex-1" block @click="toggleLoginModule('code-login')">
          {{ $t(loginModuleRecord['code-login']) }}
        </NButton>
        <NButton class="flex-1" block @click="toggleLoginModule('register')">
          {{ $t(loginModuleRecord.register) }}
        </NButton>
      </div>
      <NDivider class="text-14px text-#666 !m-0">{{ $t('otherAccountLogin') }}</NDivider>
      <div class="flex-center gap-12px">
        <NButton v-for="item in accounts" :key="item.key" type="primary" @click="handleAccountLogin(item)">
          {{ item.label }}
        </NButton>
      </div>
-->

      </div>
    </template>

    <template v-if="activeTab === 'loginEsp'">
      <CSignatureSelect class="hidden md:block" />

      <CSignatureMobileButton />
    </template>

    <NDivider class="text-14px text-#666">{{ $t('otherAccountLogin') }}</NDivider>

    <NButton type="info" size="large" block :loading="authStore.loginLoading" @click="handleSubmit">
      {{ $t('oneId') }}
    </NButton>
  </NForm>
</template>

<style scoped></style>
