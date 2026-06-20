import { ref } from 'vue';
import { defineStore } from 'pinia';
import { SetupStoreId } from '@/enum';
import { TokenService } from '@/services/token.service';

export const useMenuStore = defineStore(SetupStoreId.Menu, () => {

  const menuItems = ref([
    {
      name: 'home',
      path: '/home',
      meta: {
        title: 'home',
        i18nKey: 'home',
        icon: 'mdi:monitor-dashboard',
        permission: 'view dashboard',
      }
    },
    {
      name: 'main_candidate',
      path: '/main/candidate',
      meta: {
        title: 'candidate',
        permission: 'view candidate',
        i18nKey: 'candidate',
        icon: 'solar:users-group-rounded-bold-duotone',
      }
    },
    {
      name: 'main_sale',
      path: '/main/sale',
      meta: {
        title: 'sale',
        permission: 'view payment',
        i18nKey: 'sale',
        icon: 'solar:sale-bold-duotone',
      }
    },
    {
      name: 'main_candidate_pending-unpaid',
      path: '/main/candidate/pending-unpaid',
      meta: {
        title: 'candidatePendingUnpaid',
        permission: 'view candidate unpaid-pending',
        i18nKey: 'candidatePendingUnpaid',
        icon: 'fa6-solid:not-equal',
      }
    },
    {
      name: 'main_candidate_pending-paid',
      path: '/main/candidate/pending-paid',
      meta: {
        title: 'candidatePendingPaid',
        permission: 'view candidate paid-pending',
        i18nKey: 'candidatePendingPaid',
        icon: 'solar:document-medicine-bold-duotone',
      }
    },
    // {
    //   name: 'main_candidate-laboratory',
    //   path: '/main/candidate-laboratory',
    //   meta: {
    //     title: 'candidateLaboratory',
    //     permission: 'view laboratory',
    //     i18nKey: 'candidateLaboratory',
    //     icon: 'fontisto:laboratory',
    //   }
    // },
    {
      name: 'internal-laboratory',
      path: '/internal-laboratory',
      meta: {
        title: 'internal-laboratory',
        i18nKey: 'internal-laboratory',
        icon: 'solar:settings-bold-duotone',
      },
      children: [
        {
          name: 'main_laboratory/internal',
          path: '/main/laboratory/internal/CLINICAL',
          meta: {
            title: 'internal.CLINICAL',
            permission: 'view laboratory-clinical',
            i18nKey: 'internal.CLINICAL',
            icon: 'fontisto:laboratory',
          }
        },
        {
          name: 'main_laboratory/internal',
          path: '/main/laboratory/internal/BACTERIOLOGICAL',
          meta: {
            title: 'internal.BACTERIOLOGICAL',
            permission: 'view laboratory-bacteriological',
            i18nKey: 'internal.BACTERIOLOGICAL',
            icon: 'fontisto:laboratory',
          }
        },
      ]
    },
    {
      name: 'external-laboratory',
      path: '/external-laboratory',
      meta: {
        title: 'external-laboratory',
        i18nKey: 'external-laboratory',
        icon: 'solar:settings-bold-duotone',
      },
      children: [
        {
          name: 'main_laboratory/external',
          path: '/main/laboratory/external/CLINICAL',
          meta: {
            title: 'external.CLINICAL',
            permission: 'view laboratory-test-name-clinical',
            i18nKey: 'external.CLINICAL',
            icon: 'fontisto:laboratory',
          }
        },
        {
          name: 'main_laboratory/external',
          path: '/main/laboratory/external/BACTERIOLOGICAL',
          meta: {
            title: 'external.BACTERIOLOGICAL',
            permission: 'view laboratory-test-name-bacteriological',
            i18nKey: 'external.BACTERIOLOGICAL',
            icon: 'fontisto:laboratory',
          }
        },
      ]
    },
    {
      name: 'main_candidate_bacteriologic-laboratory-issued',
      path: '/main/candidate/bacteriologic-laboratory-issued',
      meta: {
        title: 'bacteriologicLaboratoryIssued',
        permission: 'view bacteriologic-laboratory-result',
        i18nKey: 'bacteriologicLaboratoryIssued',
        icon: 'solar:document-medicine-bold-duotone',
      }
    },
    {
      name: 'main_candidate-certificate_process',
      path: '/main/candidate-certificate/process',
      meta: {
        title: 'candidateCertificateProcess',
        permission: 'view candidate certificate-process',
        i18nKey: 'candidateCertificateProcess',
        icon: 'icon-park-twotone:time',
      }
    },
    {
      name: 'main_candidate-certificate',
      path: '/main/candidate-certificate',
      meta: {
        title: 'candidateCertificate',
        permission: 'view candidate certificate',
        i18nKey: 'candidateCertificate',
        icon: 'garden:check-badge-fill-12',
      }
    },
    {
      name: 'main_candidate_illness',
      path: '/main/candidate/illness',
      meta: {
        title: 'candidateIllness',
        permission: 'view diagnosed-illness',
        i18nKey: 'candidateIllness',
        icon: 'pajamas:warning-solid',
      }
    },
    {
      name: 'hrm',
      path: '/hrm',
      meta: {
        title: 'hrm',
        i18nKey: 'hrm',
        icon: 'solar:document-add-bold-duotone'
      },
      children: [
        {
          name: 'hrm_department',
          path: '/hrm/department',
          meta: {
            title: 'department',
            i18nKey: 'department',
            permission: 'view department',
            icon: 'solar:buildings-2-bold-duotone',
          }
        },
        {
          name: 'hrm_employee',
          path: '/hrm/employee',
          meta: {
            title: 'employee',
            permission: 'view employee',
            i18nKey: 'employee',
            icon: 'solar:users-group-rounded-bold-duotone',
          }
        },
        {
          name: 'hrm_time-sheet',
          path: '/hrm/time-sheet',
          meta: {
            title: 'timesheet',
            i18nKey: 'timesheet',
            permission: 'view timesheet',
            icon: 'solar:calendar-outline',
          }
        },
      ]
    },
    {
      name: 'contractor_supplier',
      path: '/contractor/supplier',
      meta: {
        title: 'supplier',
        permission: 'view supplier',
        i18nKey: 'supplier',
        icon: 'solar:user-bold-duotone',
      }
    },
    {
      name: 'contractor_buyer',
      path: '/contractor/buyer',
      meta: {
        title: 'buyer',
        i18nKey: 'buyer',
        permission: 'view buyer',
        icon: 'solar:user-bold-duotone',
      }
    },
    {
      name: 'contracts',
      path: '/contracts',
      meta: {
        title: 'contracts',
        i18nKey: 'contracts',
        permission: 'view contract',
        icon: 'mdi:contract',
      }
    },
    {
      name: 'warehouse',
      path: '/warehouse',
      meta: {
        title: 'warehouse',
        i18nKey: 'warehouse',
        icon: 'solar:box-bold-duotone'
      },
      children: [
        {
          name: 'warehouse_report',
          path: '/warehouse/report',
          meta: {
            title: 'warehouseReport',
            i18nKey: 'warehouseReport',
            permission: 'view warehouse',
            icon: 'solar:box-bold-duotone',
          }
        },
        {
          name: 'warehouse_income',
          path: '/warehouse/income',
          meta: {
            title: 'income',
            i18nKey: 'income',
            permission: 'view income',
            icon: 'solar:inbox-in-bold-duotone',
          }
        },
        {
          name: 'warehouse_transfer',
          path: '/warehouse/transfer',
          meta: {
            title: 'transfer',
            i18nKey: 'transfer',
            permission: 'view transfer',
            icon: 'solar:inbox-out-bold-duotone',
          }
        },
        {
          name: 'warehouse_write-off',
          path: '/warehouse/write-off',
          meta: {
            title: 'writeOff',
            i18nKey: 'writeOff',
            permission: 'view write-off',
            icon: 'solar:inbox-out-bold-duotone',
          }
        },
        {
          name: 'warehouse_inventory-document',
          path: '/warehouse/inventory-document',
          meta: {
            title: 'inventoryDocument',
            i18nKey: 'inventoryDocument',
            permission: 'view inventory',
            icon: 'solar:inbox-in-bold-duotone',
          }
        },
        {
          name: 'warehouse_request',
          path: '/warehouse/request',
          meta: {
            title: 'request',
            i18nKey: 'request',
            permission: 'view warehouse-request',
            icon: 'solar:inbox-out-bold-duotone',
          }
        },
        {
          name: 'warehouse_item-category',
          path: '/warehouse/item-category',
          meta: {
            title: 'itemCategory',
            permission: 'view item-category',
            i18nKey: 'itemCategory',
            icon: 'tabler:category-filled',
          }
        },
        {
          name: 'warehouse_item',
          path: '/warehouse/item',
          meta: {
            title: 'item',
            permission: 'view item',
            i18nKey: 'item',
            icon: 'solar:pipette-bold-duotone',
          }
        },
        {
          name: 'warehouse_item-history',
          path: '/warehouse/item-history',
          meta: {
            title: 'itemHistory',
            permission: 'view item-history',
            i18nKey: 'itemHistory',
            icon: 'solar:pipette-bold-duotone',
          }
        },
        {
          name: 'references_item-unit',
          path: '/references/item-unit',
          meta: {
            title: 'itemUnit',
            permission: 'view item-unit',
            i18nKey: 'itemUnit',
            icon: 'duo-icons:box-2',
          }
        },
        {
          name: 'warehouse_min-max',
          path: '/warehouse/min-max',
          meta: {
            title: 'minMaxValue',
            permission: 'view min-max-value',
            i18nKey: 'minMaxValue',
            icon: 'solar:pipette-bold-duotone',
          }
        },
        {
          name: 'document-setting',
          path: '/document-setting',
          meta: {
            title: 'documentSetting',
            i18nKey: 'documentSetting',
            permission: 'view document-setting',
            icon: 'solar:keyboard-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'manage',
      path: '/manage',
      meta: {
        title: 'manage',
        i18nKey: 'manage',
        icon: 'solar:settings-bold-duotone',
      },
      children: [
        {
          name: 'manage_user',
          path: '/manage/user',
          meta: {
            title: 'user',
            i18nKey: 'user',
            permission: 'view user',
            icon: 'solar:user-bold-duotone',
          }
        },
        {
          name: 'manage_role',
          path: '/manage/role',
          meta: {
            title: 'role',
            permission: 'view role',
            i18nKey: 'role',
            icon: 'solar:key-minimalistic-square-3-bold-duotone',
          },
        },
        {
          name: 'manage_cash-box',
          path: '/manage/cash-box',
          meta: {
            title: 'cashBox',
            permission: 'view cash-box',
            i18nKey: 'cashBox',
            icon: 'solar:banknote-2-bold-duotone',
          }
        },
      ]
    },

    {
      name: 'report',
      path: '/report',
      meta: {
        title: 'report',
        i18nKey: 'report',
        icon: 'solar:document-text-bold-duotone',
      },
      children: [
        {
          name: 'report_service-usage',
          path: '/report/service-usage',
          meta: {
            title: 'serviceUsage',
            i18nKey: 'serviceUsage',
            permission: 'view report service-usage',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_registry-daily',
          path: '/report/registry-daily',
          meta: {
            title: 'registryDaily',
            i18nKey: 'registryDaily',
            permission: 'view report registry-daily',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_laboratory-count',
          path: '/report/laboratory-count',
          meta: {
            title: 'laboratoryCount',
            i18nKey: 'laboratoryCount',
            permission: 'view report laboratory-count',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_report30',
          path: '/report/report30',
          meta: {
            title: 'report30',
            i18nKey: 'report30',
            permission: 'view report30',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_contractor-summary',
          path: '/report/contractor-summary',
          meta: {
            title: 'contractorSummary',
            i18nKey: 'contractorSummary',
            permission: 'view report contractor-summary',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_report5',
          path: '/report/report5',
          meta: {
            title: 'report5',
            i18nKey: 'report5',
            permission: 'view report5',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_service-usage-count',
          path: '/report/service-usage-count',
          meta: {
            title: 'serviceUsageCount',
            i18nKey: 'serviceUsageCount',
            permission: 'view report service-usage-count',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_certificate-expiring',
          path: '/report/certificate-expiring',
          meta: {
            title: 'certificateExpiring',
            i18nKey: 'certificateExpiring',
            permission: 'view report certificate-expiration',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_service-summary-by-period',
          path: '/report/service-summary-by-period',
          meta: {
            title: 'serviceSummaryByPeriod',
            i18nKey: 'serviceSummaryByPeriod',
            permission: 'view report service-summary-by-period',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_service-summary-by-departments',
          path: '/report/service-summary-by-departments',
          meta: {
            title: 'serviceSummaryByDepartments',
            i18nKey: 'serviceSummaryByDepartments',
            permission: 'view report service-summary-by-departments',
            icon: 'solar:document-bold-duotone',
          }
        },
        {
          name: 'report_zet-report',
          path: '/report/zet-report',
          meta: {
            title: 'zetReport',
            i18nKey: 'zetReport',
            permission: 'view report by-zet-report',
            icon: 'solar:document-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'references',
      path: '/references',
      meta: {
        title: 'references',
        i18nKey: 'references',
        icon: 'solar:document-add-bold-duotone'
      },
      children: [
        {
          name: 'references_translate',
          path: '/references/translate',
          meta: {
            title: 'translate',
            i18nKey: 'translate',
            permission: 'view translation',
            icon: 'icon-park-outline:earth',
          }
        },
        {
          name: 'references_bank',
          path: '/references/bank',
          meta: {
            title: 'bank',
            permission: 'view bank',
            i18nKey: 'bank',
            icon: 'solar:buildings-2-bold-duotone',
          }
        },
        {
          name: 'references_position',
          path: '/references/position',
          meta: {
            title: 'position',
            permission: 'view position',
            i18nKey: 'position',
            icon: 'solar:users-group-rounded-bold-duotone',
          }
        },
        {
          name: 'references_payment-type',
          path: '/references/payment-type',
          meta: {
            title: 'payment-type',
            permission: 'view payment-type',
            i18nKey: 'payment-type',
            icon: 'solar:wallet-money-bold-duotone',
          }
        },
        {
          name: 'references_service-type',
          path: '/references/service-type',
          meta: {
            title: 'serviceType',
            permission: 'view service-type',
            i18nKey: 'serviceType',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
        {
          name: 'references_laboratory-service-type',
          path: '/references/laboratory-service-type',
          meta: {
            title: 'laboratoryServiceType',
            permission: 'view laboratory service-type',
            i18nKey: 'laboratoryServiceType',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
        {
          name: 'references_laboratory-answer',
          path: '/references/laboratory-answer',
          meta: {
            title: 'laboratoryAnswer',
            permission: 'view laboratory-asnwer',
            i18nKey: 'laboratoryAnswer',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
        {
          name: 'references_laboratory-test-name',
          path: '/references/laboratory-test-name',
          meta: {
            title: 'laboratoryTestName',
            permission: 'view laboratory test-name',
            i18nKey: 'laboratoryTestName',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
        {
          name: 'references_disease-type',
          path: '/references/disease-type',
          meta: {
            title: 'diseaseType',
            permission: 'view disease-type',
            i18nKey: 'diseaseType',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
        {
          name: 'references_distinctive-traits',
          path: '/references/distinctive-traits',
          meta: {
            title: 'distinctiveTraits',
            permission: 'view distinctive-traits',
            i18nKey: 'distinctiveTraits',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        }
      ]
    },
  ])

  const checkPermission = url => {
    if (!import.meta.env.VITE_CHECK_PERM) {
      return true
    }

    const permissions = TokenService.getPermissions()

    if (typeof url !== 'string') {
      return Boolean(url.find(perm => permissions.includes(perm)))
    }

    return permissions?.includes(url)
  }

  const filterMenu = menus => {
    const permissions = TokenService.getPermissions()

    if (!import.meta.env.VITE_CHECK_PERM) {
      return menus
    }

    return menus
      .filter(({ children, meta: { permission } }) => {
        if (Array.isArray(children) && children.length > 0) {
          return children.some(item => !item?.meta?.permission || (permissions ?? []).includes(item?.meta?.permission))
        }

        return !permission || (permissions ?? []).includes(permission)
      })
      .map(({ children = [], ...menu }) => ({
        ...menu,
        ...(children.length && {
          children: filterMenu(children),
        }),
      }))
      .filter(item => (Array.isArray(item.children) && item.children.length > 0) || !item.children)
  }

  return {
    menuItems,
    filterMenu,
    checkPermission
  };
});
