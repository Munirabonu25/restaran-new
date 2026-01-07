<script setup>
import { ref, toRefs, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { LaboratoryTestNameService } from '@/services/main/laboratory-test-name.service';
import { LaboratoryAnswerService } from '@/services/main/laboratory-answer.service';
import { ItemService } from '@/services/main/item.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { item, isOpen } = toRefs(props);

const laboratoryTypeList = [{ id: 'BACTERIOLOGICAL', name: 'BACTERIOLOGICAL' }, { id: 'CLINICAL', name: 'CLINICAL' }]
const laboratoryAnswerList = ref([])
const loading = ref(false);
const itemList = ref([])

const initialValue = {
  name: '',
  price: '',
  orderNumber: '',
  laboratoryType: null,
  applicableGender: '',
  forLaboratory: false,

  laboratoryAnswerIds: [],

  expendableItems: [],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  name: { required },
  price: { required },
  orderNumber: { required },
  forLaboratory: { required },
  applicableGender: { required },
  laboratoryType: {
    required: requiredIf(() => form.value.forLaboratory)
  },

  expendableItems: {
    $each: helpers.forEach({
      amount: { required },
      itemId: { required },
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

const addItem = () => {
  form.value.expendableItems.push({
    amount: '',
    itemId: null,
  })
}

const removeItem = (index) => {
  form.value.expendableItems.splice(index, 1)
}

const cancel = () => {
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await LaboratoryTestNameService[item.value ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.${item.value ? 'update' : 'create'}`));

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await LaboratoryTestNameService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.name = updateItem?.name || '';
    form.value.price = updateItem?.price || '';
    form.value.orderNumber = +updateItem?.orderNumber || '';
    form.value.forLaboratory = updateItem?.forLaboratory || false;
    form.value.laboratoryType = updateItem?.laboratoryType || null;
    form.value.applicableGender = updateItem?.applicableGender || '';
    form.value.laboratoryAnswerIds = updateItem?.laboratoryAnswers?.map(item => item?.id);

    form.value.expendableItems = updateItem?.expendableItems?.map(expendable => ({ ...expendable, itemId: expendable?.item?.id || null, amount: expendable?.amount || '' })) || []

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getItemList = async () => {
  try {
    const { data: response } = await ItemService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    itemList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getLaboratoryAnswerList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
      }
    }

    const { data: response } = await LaboratoryAnswerService.list(payload);

    laboratoryAnswerList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }

      getItemList()
      getLaboratoryAnswerList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-4xl" :title="$t(item ? 'update-laboratoryTestName' : 'add-laboratoryTestName')" :show="isOpen"
    preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12 md:col-span-6" :label="$t('name')"
        :schema="v$.name" />
      <div class="col-span-12 md:col-span-6">
        <label for="applicableGender">
          {{ $t('gender') }}

          <n-radio-group v-model:value="form.applicableGender" name="gender" class="flex gap-4 mt-2">
            <n-radio value="MALE">{{ $t('male') }}</n-radio>
            <n-radio value="FEMALE">{{ $t('female') }}</n-radio>
            <n-radio value="BOTH">{{ $t('both') }}</n-radio>
          </n-radio-group>
        </label>
        <p v-if="v$.applicableGender.$error" class="mt-[2px] text-sm text-error">
          {{ $t('error.empty') }}
        </p>
      </div>
      <CInputNumber v-model:value="form.orderNumber" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('orderNumber')" :schema="v$.orderNumber" />
      <CInputNumber v-model:value="form.price" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('price')" :schema="v$.price" />

      <CSelect v-if="form.forLaboratory" v-model:value="form.laboratoryType" :disabled="loading"
        class="col-span-12 md:col-span-6" :label="$t('laboratoryType')" :options="laboratoryTypeList"
        :schema="v$.laboratoryType" :render-label="item => $t(`${item?.name}`)" value-field="id" />

      <div class="col-span-12 md:col-span-6 flex items-center">
        <n-checkbox v-model:checked="form.forLaboratory">
          {{ $t('forLaboratory') }}
        </n-checkbox>
      </div>

      <CSelect v-model:value="form.laboratoryAnswerIds" :disabled="loading" class="col-span-12"
        :label="$t('laboratoryAnswer')" :options="laboratoryAnswerList" :schema="v$.laboratoryAnswerIds"
        :render-label="item => item?.name" multiple value-field="id" />

      <n-table :single-line="false" class="col-span-12">
        <thead>
          <tr>
            <th>№</th>
            <th>{{ $t('item') }}</th>
            <th>{{ $t('itemUnit') }}</th>
            <th>{{ $t('count') }}</th>
            <th style="text-align: center;">{{ $t('actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="form.expendableItems?.length">
            <tr v-for="(item, index) in form.expendableItems" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                <CSelect v-model:value="item.itemId" :disabled="loading" :placeholder="$t('item')" :options="itemList"
                  :schema="v$.expendableItems.$each.$response.$data[index].itemId" :render-label="item => item?.name"
                  value-field="id" :error-text="false" />
              </td>
              <td>
                {{itemList?.find(i => i.id === item.itemId)?.itemUnit?.name}}
              </td>
              <td>
                <CInputNumber v-model:value="item.amount" :disabled="loading" :placeholder="$t('amount')"
                  :schema="v$.expendableItems.$each.$response.$data[index].amount" :error-text="false" />
              </td>
              <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)" />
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
