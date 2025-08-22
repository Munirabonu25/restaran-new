<script setup lang="ts">
import { checkPermission } from '@/utils/check-permission'
import type { PopoverPlacement } from 'naive-ui';
import { twMerge } from 'tailwind-merge';

defineOptions({
  name: 'ButtonIcon',
  inheritAttrs: false
});

interface Props {
  /** Button class */
  class?: string;
  /** Iconify icon name */
  icon?: string;
  /** Tooltip content */
  tooltipContent?: string;
  /** Tooltip placement */
  tooltipPlacement?: PopoverPlacement;
  zIndex?: number;
  withConfirm?: boolean;
  iconClass?: string;
  positiveClick?: any;
  permission?: any;
}

const props = withDefaults(defineProps<Props>(), {
  class: '',
  iconClass: '!',
  icon: '',
  withConfirm: false,
  tooltipContent: '',
  tooltipPlacement: 'bottom',
  zIndex: 98
});

const DEFAULT_CLASS = 'h-[36px] text-icon';

const isVisible = props.permission ? checkPermission(props.permission) : true
</script>

<template>
  <template v-if="withConfirm">
    <NTooltip v-if="isVisible" :placement="tooltipPlacement" :z-index="zIndex" :disabled="!tooltipContent">
      <template #trigger>
        <NPopconfirm :positive-text="$t('common.yes')" :negative-text="$t('common.no')"
          @positive-click="props.positiveClick">
          <template #trigger>
            <NButton quaternary v-bind="$attrs" :class="twMerge(DEFAULT_CLASS, props.class)">
              <div class="flex items-center gap-2">
                <slot>
                  <SvgIcon :icon="icon" :class="props.iconClass" />
                </slot>
              </div>
            </NButton>
          </template>
          {{ $t('common.confirmDelete') }}
        </NPopconfirm>
      </template>
      {{ tooltipContent }}
    </NTooltip>
  </template>
  <template v-else>
    <NTooltip v-if="isVisible" :placement="tooltipPlacement" :z-index="zIndex" :disabled="!tooltipContent">
      <template #trigger>
        <NButton quaternary :class="twMerge(DEFAULT_CLASS, props.class)" v-bind="$attrs">
          <div class="flex-center gap-8px">
            <slot>
              <SvgIcon :icon="icon" :class="props.iconClass" />
            </slot>
          </div>
        </NButton>
      </template>
      {{ tooltipContent }}
    </NTooltip>
  </template>
</template>

<style scoped></style>
