from approval import create_approval

def request_booking(name: str, slot: str):
    """Slot book karne ki request banata hai. Asli booking owner ke approve karne ke baad hogi"""
    if not name or not slot:
        return "Error: Naam aur slot dono chahiye"

    approval_id = create_approval("booking", {"name": name, "slot": slot})

    return f"Request owner ko bhej di. Approval ID: {approval_id}. Owner haan bolega tabhi book hoga"