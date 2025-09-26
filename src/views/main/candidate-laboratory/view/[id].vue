<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import uploadForm from '@/views/main/candidate/modules/upload-form.vue';
import DiagnosedIllnessForm from '../modules/diagnosed-illness-form.vue';

const router = useRouter()
const route = useRoute()

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;

const diagnosedIllnessFormModal = ref(false)
const uploadFormModal = ref(false)
const usageData = ref(null)

const cancel = () => {
  router.back()
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(route?.params?.id);

    usageData.value = response.data;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const successUploadForm = () => {
  diagnosedIllnessFormModal.value = false
  uploadFormModal.value = false
  getUsageService()
  cancel()
}

onMounted(() => {
  getUsageService()
})
</script>

<template>
  <div>
    <div class="h-[70vh]">
      <iframe :src="`${baseUrl}/${usageData?.laboratoryAnswerUrl?.[0]}`" type="" class="w-full h-full" />
    </div>

    <NCard class="card-wrapper no-print mt-2">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton v-if="usageData?.medicalExaminationStatus === 'UNDER_EXAMINATION'" size="medium" type="warning" :loading="loading"
          @click="diagnosedIllnessFormModal = true">
          {{ $t('reject') }}
        </NButton>
        <NButton v-if="usageData?.medicalExaminationStatus === 'UNDER_EXAMINATION'" size="medium" type="primary" :loading="loading"
          @click="uploadFormModal = true">
          {{ $t('accept') }}
        </NButton>
      </div>
    </NCard>

    <diagnosed-illness-form :service-id="route.params?.id" :isOpen="diagnosedIllnessFormModal"
      @cancel="diagnosedIllnessFormModal = false" @success="successUploadForm" />

    <upload-form :service-id="route.params?.id" :isOpen="uploadFormModal" @cancel="uploadFormModal = false"
      @success="successUploadForm" />
  </div>
</template>

<style lang="scss">
@media print {
  .certificate {
    .shadow-md {
      box-shadow: none;
    }
  }
}
</style>
