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
      name: 'precept',
      path: '/precept',
      meta: {
        title: 'precept.title',
        i18nKey: 'precept.title',
        icon: 'solar:question-circle-bold-duotone',
      },
      children: [
        {
          name: 'precept_video',
          path: '/precept/video',
          meta: {
            title: 'precept.video',
            i18nKey: 'precept.video',
            permission: 'view precept-video',
            icon: 'solar:videocamera-record-bold-duotone',
          }
        },
        {
          name: 'precept_text',
          path: '/precept/text',
          meta: {
            title: 'precept.text',
            i18nKey: 'precept.text',
            permission: 'view precept-text',
            icon: 'solar:document-text-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'product',
      path: '/product',
      meta: {
        title: 'product.title',
        i18nKey: 'product.title',
        icon: 'solar:bag-4-bold-duotone',
      },
      children: [
        {
          name: 'product_item',
          path: '/product/item',
          meta: {
            title: 'item',
            permission: 'view item',
            i18nKey: 'item',
            icon: 'solar:pipette-bold-duotone',
          }
        },
        {
          name: 'product_min-max',
          path: '/product/min-max',
          meta: {
            title: 'minMaxValue',
            permission: 'view min-max-value',
            i18nKey: 'minMaxValue',
            icon: 'solar:pipette-bold-duotone',
          }
        },
      ]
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
          name: 'warehouse_item-history',
          path: '/warehouse/item-history',
          meta: {
            title: 'itemHistory',
            permission: 'view item-history',
            i18nKey: 'itemHistory',
            icon: 'solar:pipette-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'department-management',
      path: '/department-management',
      meta: {
        title: 'departmentController.title',
        i18nKey: 'departmentController.title',
        icon: 'solar:buildings-2-bold-duotone',
      },
      children: [
        {
          name: 'department-management_department',
          path: '/department-management/department',
          meta: {
            title: 'department',
            i18nKey: 'department',
            permission: 'view department',
            icon: 'solar:buildings-2-bold-duotone',
          }
        },
        {
          name: 'department-management_department-type',
          path: '/department-management/department-type',
          meta: {
            title: 'departmentType',
            i18nKey: 'departmentType',
            permission: 'view department-type',
            icon: 'solar:buildings-2-bold-duotone',
          }
        },
        {
          name: 'department-management_hall',
          path: '/department-management/hall',
          meta: {
            title: 'hall',
            i18nKey: 'hall',
            permission: 'view hall',
            icon: 'solar:square-academic-cap-bold-duotone',
          }
        },
        {
          name: 'department-management_tablecloth',
          path: '/department-management/tablecloth',
          meta: {
            title: 'tableclothController.title',
            i18nKey: 'tableclothController.title',
            permission: 'view tablecloth',
            icon: 'solar:square-academic-cap-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'tariff-management',
      path: '/tariff-management',
      meta: {
        title: 'tariffController.title',
        i18nKey: 'tariffController.title',
        icon: 'solar:dollar-bold-duotone',
      },
      children: [
        {
          name: 'tariff-management_tariff',
          path: '/tariff-management/tariff',
          meta: {
            title: 'tariffController.title',
            i18nKey: 'tariffController.title',
            permission: 'view tariff',
            icon: 'solar:dollar-bold-duotone',
          }
        },
        {
          name: 'tariff-management_tariff-feature',
          path: '/tariff-management/tariff-feature',
          meta: {
            title: 'tariffFeatureController.title',
            i18nKey: 'tariffFeatureController.title',
            permission: 'view tariff-feature',
            icon: 'solar:dollar-bold-duotone',
          }
        },
      ]
    },
    {
      name: 'contractor-management',
      path: '/contractor-management',
      meta: {
        title: 'contractor.management',
        i18nKey: 'contractor.management',
        icon: 'solar:user-bold-duotone',
      },
      children: [
        {
          name: 'contractor-management_buyer',
          path: '/contractor-management/buyer',
          meta: {
            title: 'buyer',
            i18nKey: 'buyer',
            permission: 'view buyer',
            icon: 'solar:user-bold-duotone',
          }
        },
        {
          name: 'contractor-management_supplier',
          path: '/contractor-management/supplier',
          meta: {
            title: 'supplier',
            permission: 'view supplier',
            i18nKey: 'supplier',
            icon: 'solar:user-bold-duotone',
          }
        },
        {
          name: 'contractor-management_contract',
          path: '/contractor-management/contract',
          meta: {
            title: 'contracts',
            i18nKey: 'contracts',
            permission: 'view contract',
            icon: 'mdi:contract',
          }
        },
        {
          name: 'contractor-management_contractor-group',
          path: '/contractor-management/contractor-group',
          meta: {
            title: 'contractorGroup',
            i18nKey: 'contractorGroup',
            permission: 'view contractor-group',
            icon: 'solar:users-group-rounded-bold-duotone',
          }
        },
        {
          name: 'contractor-management_contractor-category',
          path: '/contractor-management/contractor-category',
          meta: {
            title: 'contractorCategory',
            i18nKey: 'contractorCategory',
            permission: 'view contractor-categories',
            icon: 'tabler:category-filled',
          }
        },
      ]
    },
    {
      name: 'user-management',
      path: '/user-management',
      meta: {
        title: 'user.management',
        i18nKey: 'user.management',
        icon: 'solar:users-group-rounded-bold-duotone',
      },
      children: [
        {
          name: 'user-management_user',
          path: '/user-management/user',
          meta: {
            title: 'user',
            i18nKey: 'user',
            permission: 'view user',
            icon: 'solar:user-bold-duotone',
          }
        },
        {
          name: 'user-management_employee',
          path: '/user-management/employee',
          meta: {
            title: 'employee',
            permission: 'view employee',
            i18nKey: 'employee',
            icon: 'solar:users-group-rounded-bold-duotone',
          }
        },
        {
          name: 'user-management_time-sheet',
          path: '/user-management/time-sheet',
          meta: {
            title: 'timesheet',
            i18nKey: 'timesheet',
            permission: 'view timesheet',
            icon: 'solar:calendar-outline',
          }
        },
        {
          name: 'user-management_role',
          path: '/user-management/role',
          meta: {
            title: 'role',
            permission: 'view role',
            i18nKey: 'role',
            icon: 'solar:key-minimalistic-square-3-bold-duotone',
          },
        },
      ]
    },
    {
      name: 'directory',
      path: '/directory',
      meta: {
        title: 'Directory',
        i18nKey: 'Directory',
        icon: 'solar:document-add-bold-duotone'
      },
      children: [
        {
          name: 'directory_item-category',
          path: '/directory/item-category',
          meta: {
            title: 'itemCategory',
            permission: 'view item-category',
            i18nKey: 'itemCategory',
            icon: 'tabler:category-filled',
          }
        },
        {
          name: 'directory_item-unit',
          path: '/directory/item-unit',
          meta: {
            title: 'itemUnit',
            permission: 'view item-unit',
            i18nKey: 'itemUnit',
            icon: 'duo-icons:box-2',
          }
        },
        {
          name: 'directory_item-type',
          path: '/directory/item-type',
          meta: {
            title: 'itemType',
            permission: 'view item-type',
            i18nKey: 'itemType',
            icon: 'duo-icons:box-2',
          }
        },
        {
          name: 'directory_mxik-code',
          path: '/directory/mxik-code',
          meta: {
            title: 'mxikCode.title',
            permission: 'view mxik-code',
            i18nKey: 'mxikCode.title',
            icon: 'solar:document-add-bold-duotone',
          }
        },
        {
          name: 'directory_document-setting',
          path: '/directory/document-setting',
          meta: {
            title: 'documentSetting',
            i18nKey: 'documentSetting',
            permission: 'view document-setting',
            icon: 'solar:keyboard-bold-duotone',
          }
        },
        {
          name: 'directory_cash-box',
          path: '/directory/cash-box',
          meta: {
            title: 'cashBox',
            permission: 'view cashbox',
            i18nKey: 'cashBox',
            icon: 'solar:banknote-2-bold-duotone',
          }
        },
        {
          name: 'directory_currency-type',
          path: '/directory/currency-type',
          meta: {
            title: 'currencyType',
            permission: 'view currency-type',
            i18nKey: 'currencyType',
            icon: 'solar:wallet-money-bold-duotone',
          }
        },
        {
          name: 'directory_extra-cost-type',
          path: '/directory/extra-cost-type',
          meta: {
            title: 'extraCostType',
            permission: 'view extra-cost',
            i18nKey: 'extraCostType',
            icon: 'solar:wallet-money-bold-duotone',
          }
        },
        {
          name: 'directory_payment-type',
          path: '/directory/payment-type',
          meta: {
            title: 'payment-type',
            permission: 'view payment-type',
            i18nKey: 'payment-type',
            icon: 'solar:wallet-money-bold-duotone',
          }
        },
        {
          name: 'directory_position',
          path: '/directory/position',
          meta: {
            title: 'position',
            permission: 'view position',
            i18nKey: 'position',
            icon: 'solar:users-group-rounded-bold-duotone',
          }
        },
        {
          name: 'directory_cashbox-type',
          path: '/directory/cashbox-type',
          meta: {
            title: 'cashboxType',
            permission: 'view cashbox-type',
            i18nKey: 'cashboxType',
            icon: 'solar:banknote-2-bold-duotone',
          }
        },
        {
          name: 'directory_sale-type',
          path: '/directory/sale-type',
          meta: {
            title: 'saleType',
            permission: 'view sale-type',
            i18nKey: 'saleType',
            icon: 'solar:tag-price-bold-duotone',
          }
        },
        {
          name: 'directory_barcode-type',
          path: '/directory/barcode-type',
          meta: {
            title: 'barcodeType',
            permission: 'view barcode-type',
            i18nKey: 'barcodeType',
            icon: 'solar:scanner-bold-duotone',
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
          name: 'references_service-type',
          path: '/references/service-type',
          meta: {
            title: 'serviceType',
            permission: 'view service-type',
            i18nKey: 'serviceType',
            icon: 'streamline-ultimate:laboratory-drug-file',
          }
        },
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
