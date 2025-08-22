<template>
  <n-layout class="h-screen">
    <!-- Toolbar -->
    <n-layout-header bordered class="h-16 flex items-center px-4">
      <div class="flex justify-between items-center w-full">
        <div class="flex items-center space-x-2">
          <n-tooltip placement="bottom">
            <template #trigger>
              <n-button quaternary circle @click="handleExit">
                <SvgIcon icon="uis:angle-left" class="w-6 h-6" />
              </n-button>
            </template>
            {{ $t('back') }}
          </n-tooltip>

          <n-text strong>{{ data?.externalModule }}</n-text>
        </div>

        <div class="hidden lg:flex flex-row items-center space-x-2">
          <n-button circle quaternary @click="handleZoomTool('out')">
            <SvgIcon icon="tabler:minus" class="w-6 h-6" />
          </n-button>

          <n-input type="text" class="w-16 text-center" v-model:value="currentScaleInput" size="medium" />

          <n-button circle quaternary @click="handleZoomTool('in')">
            <SvgIcon icon="tabler:plus" class="w-6 h-6" />
          </n-button>

          <n-button circle quaternary @click="handleDownloadFile">
            <SvgIcon icon="solar:file-download-bold-duotone" class="w-6 h-6" />
          </n-button>
        </div>
        <div>
          <n-button circle quaternary @click="handleRightSidebar">
            <SvgIcon :icon="openRightSideBar ? 'material-symbols:close-rounded' : 'material-symbols:menu-rounded'"
              class="w-6 h-6" />
          </n-button>
        </div>
      </div>
    </n-layout-header>

    <!-- Main content -->
    <n-layout has-sider sider-placement="right">
      <n-layout-content class="overflow-hidden">
        <div class="h-full overflow-auto">
          <v-pdf-viewer ref="vpvRef" class="vpv-class"
            :src="'https://webimzo.uz/api/Sign/DownloadFile/3472a3d5-86c2-4890-867a-c94a760204b8'" @loaded="onLoaded" />
        </div>
      </n-layout-content>

      <n-layout-sider v-if="!isMobile" bordered :style="{
        width: openRightSideBar ? '350px' : '0px',
        transition: 'width 0.3s ease-in-out'
      }" collapse-mode="width">
        asdasdasd
      </n-layout-sider>

      <n-drawer v-else v-model:show="openRightSideBar" placement="right" width="350">
        asdasdasd
      </n-drawer>
    </n-layout>
  </n-layout>
</template>

<script setup>
// import { usePdf, VSidebar, VViewer, VToolbar } from '@/modules/@vue-pdf-viewer/viewer'
import { ref, watch, computed, unref, reactive, onUnmounted, onMounted } from 'vue'
// import { VPdfViewer } from '~/packages/@vue-pdf-viewer/viewer';
import { useRoute, useRouter } from 'vue-router'
import { useBreakpoints } from '@vueuse/core';

// import '@/modules/@vue-pdf-viewer/viewer/styles.css'

// const { pdf, pages } = usePdf(data.value?.printableLink)

const router = useRouter()
const route = useRoute()

const openRightSideBar = ref(true)
const openLeftSideBar = ref(false)
const pdfViewer = ref(null)
const vpvRef = ref(null)

const data = ref()

const breakpoints = useBreakpoints({
  md: 768
})

const isMobile = breakpoints.smallerOrEqual('md')

const zoomControl = computed(() => vpvRef.value?.zoomControl)

const currentScale = computed(() => zoomControl.value?.scale)

const currentScaleInput = ref(100)

const handleZoomTool = (type) => {
  const zoomCtrl = unref(zoomControl)

  if (!zoomCtrl) return

  const scale = unref(currentScale)

  if (type === "in") {
    scale && zoomCtrl.zoom(scale + 0.1)
    currentScaleInput.value = (currentScale.value * 100).toFixed(0)
  } else if (type === "out") {
    scale && zoomCtrl.zoom(scale - 0.1)
    currentScaleInput.value = (currentScale.value * 100).toFixed(0)
  } else {
    zoomCtrl.zoom(type)
  }
}

const onLoaded = (val) => {
  console.log(val);

  zoomControl.value.zoom(1)
}

watch(currentScaleInput, (val) => {
  const zoomCtrl = unref(zoomControl)

  if (!zoomCtrl) return

  const parsed = parseFloat(val)
  if (!isNaN(parsed)) {
    zoomCtrl.zoom(parsed / 100)
  }
})

const downloadControl = computed(() => vpvRef.value?.downloadControl);

const handleDownloadFile = () => {
  const downloadCtrl = unref(downloadControl);

  if (!downloadCtrl) return;

  downloadCtrl.download();
};

const handleExit = () => {
  if (route.query.redirect) {
    window.location.href = route.query.redirect
  } else {
    router.push('/documents-to-be-signed')
  }
}

const handleRightSidebar = () => {
  openRightSideBar.value = !openRightSideBar.value
}

// const getData = async () => {
//   try {
//     const payload = {
//       requestId: route.query?.requestId,
//       secretKey: route.query?.secretKey,
//     }

//     const { data: response } = await SignService.getFree(payload)

//     data.value = response.result
//   } catch (error) {
//     console.log(error);
//   }
// }

onMounted(() => {
  // getData()
})

</script>

<style lang="scss">
.vpv-class {

  .vpv-pages-inner-container {
    overflow-x: auto !important;
  }

  .vpv-body-wrapper {
    margin-top: 0;
  }

  .vpv-sidebar-features {
    display: none;
  }

  .vpv-toolbar-wrapper {
    display: none;
  }
}

.vpv-class {
  height: 100%;
  width: 100%;
  max-height: calc(100vh - 64px);
}
</style>
