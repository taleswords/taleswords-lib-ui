// One scroll lock for every open ModalBase: the page behind stays still while at least one modal is open.
// Module state, shared by all instances; each instance releases only the share it acquired.

let openModals = 0

export function acquireScrollLock(): void {
    openModals++
    if (openModals === 1) {
        document.body.classList.add('modal-open')
    }
}

export function releaseScrollLock(): void {
    if (openModals === 0) return
    openModals--
    if (openModals === 0) {
        document.body.classList.remove('modal-open')
    }
}
