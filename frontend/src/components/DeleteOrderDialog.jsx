import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const DeleteOrderDialog = ({ open, onOpenChange, orderNumber, onConfirm, isDeleting }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="delete-order-dialog">
        <DialogHeader>
          <DialogTitle data-testid="delete-order-dialog-title">Remover ordem de serviço</DialogTitle>
          <DialogDescription data-testid="delete-order-dialog-description">
            Esta ação não pode ser desfeita. A OS <strong>{orderNumber}</strong> será apagada.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="delete-order-cancel-button"
          >
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isDeleting}
            data-testid="delete-order-confirm-button"
          >
            {isDeleting ? "Removendo..." : "Confirmar remoção"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
