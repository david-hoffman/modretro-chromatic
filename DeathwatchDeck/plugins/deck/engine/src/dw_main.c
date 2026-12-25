#pragma bank 255
#include <gb/gb.h>
#include <gb/cgb.h>
#include "interrupts.h"
void dw_main(void) OLDCALL BANKED {
    display_off();
    disable_interrupts();
    IE_REG=VBL_IFLAG;
    remove_VBL(VBL_isr);
    ENABLE_OAM_DMA;
    SCX_REG=SCY_REG=0;
    LCDC_REG=LCDCF_BG8000|LCDCF_OBJ16|LCDCF_OBJON|LCDCF_BGON;
    enable_interrupts();
    fill_bkg_rect(0,0,20,18,0);
    set_bkg_palette_entry(0,0,RGB(27,3,7));
    DISPLAY_ON;
    while(1) vsync();
}
