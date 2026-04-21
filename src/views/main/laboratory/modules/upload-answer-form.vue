<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { helpers, required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { CandidateService } from '@/services/main/candidate.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { listWithDisabledIds } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  laboratoryType: {
    type: String,
  },
  selectedItem: {
    type: Object
  }
});

const { selectedItem, laboratoryType, isOpen } = toRefs(props);

const loading = ref(false);

const initialValue = {
  items: [
    {
      id: null,
      laboratoryAnswerId: ''
    }
  ],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  items: {
    $each: helpers.forEach({
      id: { required },
      laboratoryAnswerId: { required },
    })
  }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(initialValue);

  v$.value.$reset();
};

const cancel = () => {
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const addItem = () => {
  form.value.items.push({
    id: null,
    laboratoryAnswerId: null,
  })
}

const removeItem = (index) => {
  form.value.items.splice(index, 1)
}

const getAnswerOptions = id => {
  return selectedItem.value?.[laboratoryType.value === 'LABORATORY' ? 'laboratories' : 'laboratoryTests']?.find(item => item?.id === id)?.laboratoryAnswers || []
}

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = form.value.items;

      const { data: response } = await CandidateService[laboratoryType.value === 'LABORATORY' ? 'uploadLaboratoryAnswer' : 'uploadLaboratoryTestNameAnswer'](payload);

      window.$message?.success(response?.message);

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

watch(
  [laboratoryType, isOpen],
  () => {
    if (laboratoryType.value && isOpen.value) {
      setDefault()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-4xl" :title="laboratoryType" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <div class="col-span-12 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-lg">
        <div class="flex flex-row justify-between">
          <span>{{ $t('fullName') }}</span>
          <span>
            {{ `${selectedItem?.candidate?.lastName || ''} ${selectedItem?.candidate?.firstName || ''}
            ${selectedItem?.candidate?.parentName || ''}`
            }}
          </span>
        </div>
        <div class="flex flex-row justify-between">
          <span>{{ $t('birthdate') }}</span>
          <span>
            {{ selectedItem?.candidate?.birthDate }}
          </span>
        </div>
      </div>

      <div class="col-span-12 border"></div>

      <div class="col-span-12 md:col-span-4 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-lg"
        v-for="(item, index) in selectedItem?.laboratories" :key="index">
        <span class="font-semibold">{{ `${item?.labTestName || item?.laboratoryServiceTypeName}` }}</span>
        <div class="flex flex-row flex-wrap gap-1">
          <span class="font-semibold">{{ $t('sampleNumber') }}:</span>
          <span>{{ item?.sampleNumber }}</span>
        </div>
        <span>
          {{ item?.laboratoryReceivedDate }}
        </span>
      </div>

      <n-table :single-line="false" class="col-span-12" size="small">
        <thead>
          <tr>
            <th>№</th>
            <th>{{ $t('serviceType') }}</th>
            <th>{{ $t('laboratoryAnswer') }}</th>
            <th style="text-align: center;">{{ $t('actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="form.items?.length">
            <tr v-for="(item, index) in form.items" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                <CSelect v-model:value="item.id" :disabled="loading" :placeholder="$t('item')"
                  :options="listWithDisabledIds(selectedItem?.laboratories, form.items?.map((value, key) => key !== index ? value?.id : ''))"
                  :schema="v$.items.$each.$response.$data[index].id"
                  :render-label="item => `${item?.labTestName || item?.laboratoryServiceTypeName}`" value-field="id"
                  :error-text="false" />
              </td>
              <td>
                <CSelect v-model:value="item.laboratoryAnswerId" :disabled="loading" :placeholder="$t('item')"
                  :options="getAnswerOptions(item?.id)"
                  :schema="v$.items.$each.$response.$data[index].laboratoryAnswerId" :render-label="item => item?.name"
                  value-field="id" :error-text="false" />
              </td>
              <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)"
                  :disabled="form.items?.length === 1" />
              </td>
            </tr>
          </template>
          <template v-else>
            <tr>
              <td colspan="100">
                <NButton class="w-full" size="medium" strong secondary type="primary" :loading="loading"
                  @click="addItem">
                  {{ $t('addItem') }}
                </NButton>
              </td>
            </tr>
          </template>
        </tbody>
      </n-table>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
