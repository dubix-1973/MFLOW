// icons.js
// Maps the `icon` string stored on each item (see tree_data.json) to an
// actual icon component. Swap the import for whatever icon set you use
// (lucide-vue-next, heroicons, your own SVG components, etc).
import {
  Building2,   // level 0 - MCenters
  User,        // level 1 - Users
  ClipboardList, // level 2 - Orders
  Loader,      // level 3 - file status: In Progress
  FileCheck,   // level 3 - file status: Scanned succesfully
  FileX,       // level 3 - file status: File Blocked
  HelpCircle,  // fallback for anything unrecognized
} from 'lucide-vue-next'

export const iconMap = {
  'building': Building2,
  'user': User,
  'clipboard-list': ClipboardList,
  'loader': Loader,
  'file-check': FileCheck,
  'file-x': FileX,
}

export function resolveIcon(name) {
  return iconMap[name] || HelpCircle
}